import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { TextStyle } from 'react-native';
import { RichEditor, RichToolbar, actions } from 'react-native-pell-rich-editor';
import { createNote, updateNote, NoteRecord } from '../../api';
import { useNotesContext } from '../../context/NotesContext';
import { useSavedNotesNavigation } from '../../navigation/TabNavigatorSavedNotes';

const toolbarIconStyle: TextStyle = {
  color: '#0f172a',
  fontSize: 20,
  fontWeight: '700',
  paddingHorizontal: 6,
};

const BoldIcon = () => <Text style={toolbarIconStyle}>B</Text>;
const ItalicIcon = () => <Text style={toolbarIconStyle}>I</Text>;
const UnderlineIcon = () => <Text style={toolbarIconStyle}>U</Text>;
const Heading1Icon = () => <Text style={toolbarIconStyle}>A+</Text>;
const Heading3Icon = () => <Text style={toolbarIconStyle}>A-</Text>;
const AlignIconBase: React.FC<{ variant: 'left' | 'center' | 'right' }> = ({ variant }) => {
  const lineWidths = [18, 14, 18];
  return (
    <View
      style={[
        styles.alignIcon,
        variant === 'left' && styles.alignLeftIcon,
        variant === 'center' && styles.alignCenterIcon,
        variant === 'right' && styles.alignRightIcon,
      ]}
    >
      {lineWidths.map((width, idx) => (
        <View key={idx} style={[styles.alignLine, { width }]} />
      ))}
    </View>
  );
};
const AlignLeftIcon = () => <AlignIconBase variant="left" />;
const AlignCenterIcon = () => <AlignIconBase variant="center" />;
const AlignRightIcon = () => <AlignIconBase variant="right" />;
const BulletsIcon = () => <Text style={toolbarIconStyle}>• •</Text>;
const OrderedIcon = () => <Text style={toolbarIconStyle}>1.</Text>;

type Props = {
  onBack?: () => void;
  onSaved?: () => void;
  resetKey?: number;
  note?: NoteRecord | null; // Optional note for editing.
};

const colorOptionsData = [
  { name: 'white', hex: '#ffffff' },
  { name: 'green', hex: '#dcfce7' },
  { name: 'blue', hex: '#dbeafe' },
  { name: 'light pink', hex: '#fce7f3' },
  { name: 'orange', hex: '#ffedd5' },
  { name: 'dark pink', hex: '#fbcfe8' },
];
const defaultColor = colorOptionsData[0];

const NoteEditorScreen: React.FC<Props> = ({ onBack, onSaved, note }) => {
  const { fetchNotes } = useNotesContext();
  const { goBack } = useSavedNotesNavigation();
  const resolvedBack = onBack || goBack;
  const resolvedOnSaved =
    onSaved ||
    (async () => {
      await fetchNotes();
      goBack();
    });

  const editorRef = useRef<RichEditor>(null);
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [selectedColor, setSelectedColor] = useState(
    note ? colorOptionsData.find((c) => c.name === note.color)?.hex ?? colorOptionsData[0].hex : colorOptionsData[0].hex
  );
  const [selectedColorName, setSelectedColorName] = useState(note?.color ?? colorOptionsData[0].name);
  const [isImportant, setIsImportant] = useState(!!note?.is_important);
  const [saving, setSaving] = useState(false);
  const editorTheme = useMemo(
    () => ({
      backgroundColor: selectedColor,
      color: '#0f172a',
      placeholderColor: '#d1d5db',
      contentCSSText: 'font-size: 16px; line-height: 1.6; padding: 12px;',
    }),
    [selectedColor]
  );

  useEffect(() => {
    if (note) {
      const resolvedColor = note.color ? colorOptionsData.find((c) => c.name === note.color) ?? defaultColor : defaultColor;
      setTitle(note.title || '');
      setContent(note.content || '');
      setSelectedColor(resolvedColor.hex);
      setSelectedColorName(resolvedColor.name);
      setIsImportant(!!note.is_important);
      // Ensure editor content matches when switching notes
      editorRef.current?.setContentHTML?.(note.content || '');
    }
  }, [note]);

  const collectContent = async () => {
    const htmlFromEditor = await editorRef.current?.getContentHtml?.();
    const candidate = (htmlFromEditor ?? content ?? '').trim();
    // If the editor returns plain text (no tags), wrap it so formatting persists when saved.
    if (candidate && !candidate.includes('<')) {
      console.log('collectContent: wrapping plain text in <p> tag');
      return `<p>${candidate}</p>`;
    }
    const normalized = candidate
      .replace(/<strong>/g, '<b>')
      .replace(/<\/strong>/g, '</b>')
      .replace(/<em>/g, '<i>')
      .replace(/<\/em>/g, '</i>');
    console.log('NoteEditorScreen collectContent length:', normalized.length);
    return normalized;
  };

  const handleBack = useCallback(() => {
    console.log('Back pressed in NoteEditorScreen');
    resolvedBack();
  }, [resolvedBack]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  }, [handleBack]);

  type SaveOptions = { suppressAlerts?: boolean; skipValidation?: boolean };

  const saveNote = async (options: SaveOptions = {}) => {
    const { suppressAlerts = false, skipValidation = false } = options;
    const sanitizedTitle = title.trim();
    const htmlContent = await collectContent();

    if (!skipValidation) {
      if (!sanitizedTitle) {
        Alert.alert('Validation', 'Please enter a title.');
        console.log('saveNote blocked: empty title');
        return;
      }
      if (!htmlContent) {
        Alert.alert('Validation', 'Please enter note content.');
        console.log('saveNote blocked: empty content');
        return;
      }
    }

    if (saving) {
      console.log('saveNote skipped: already saving');
      return;
    }

    setSaving(true);
    try {
      console.log('Saving note payload', {
        action: note ? 'update' : 'create',
        title: sanitizedTitle,
        is_important: isImportant,
        color: selectedColorName,
        contentSample: htmlContent.slice(0, 120),
        contentLength: htmlContent.length,
      });

      const payload = {
        chapter_id: null,
        title: sanitizedTitle,
        content: htmlContent,
        color: selectedColorName,
        is_important: isImportant,
      };

      const result = note ? await updateNote(note.id, payload) : await createNote(payload);
      console.log('Supabase save result', result);
      const error = result.error;

      if (error) {
        console.warn('saveNote supabase error', error);
        if (!suppressAlerts) Alert.alert('Save failed', error);
        return false;
      }

      if (!suppressAlerts) Alert.alert('Success', note ? 'Note updated successfully!' : 'Note saved successfully!');
      setTitle('');
      setContent('');
      setSelectedColor(colorOptionsData[0].hex);
      setSelectedColorName(colorOptionsData[0].name);
      setIsImportant(false);
      console.log('saveNote success, invoking onSaved');

      try {
        await Promise.resolve(resolvedOnSaved());
      } catch (err: any) {
        console.error('onSaved handler failed', err);
        Alert.alert('Note saved, but refresh failed', err?.message || 'Unknown error while refreshing list.');
      }

      // Ensure editor closes even if parent logic changes
      handleBack();
      return true;
    } catch (err: any) {
      console.error('NoteEditorScreen saveNote error', err);
      if (!suppressAlerts) Alert.alert('Save failed', err?.message || 'Unknown error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSavePress = async () => {
    console.log('Save/Update button pressed', { noteId: note?.id });
    try {
      await saveNote();
    } catch (err) {
      console.error('Unhandled saveNote error', err);
    }
  };

  const resetForm = () => {
    const applyReset = () => {
      setTitle('');
      setContent('');
      setSelectedColor(defaultColor.hex);
      setSelectedColorName(defaultColor.name);
      setIsImportant(false);
      editorRef.current?.setContentHTML?.('');
    };

    Alert.alert(
      'Reset note?',
      'This will clear the title, content, and set the color to white.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: applyReset },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardWrapper}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.iconButton} onPress={handleBack}>
              <Text style={styles.iconButtonText}>{"\u2190"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSavePress}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>{note ? 'Update' : 'Save'}</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.titleInput}
            placeholder="Note title"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
          />

          <View style={[styles.editorContainer, { backgroundColor: selectedColor }]}>
            <RichEditor
              ref={editorRef}
              initialContentHTML={content}
              style={styles.richEditor}
              editorStyle={editorTheme}
              placeholder="Start writing here..."
              onChange={setContent}
            />
          </View>

          <View style={styles.colorSection}>
            <Text style={styles.colorLabel}>Color</Text>
            <View style={styles.colorPaletteRow}>
              {colorOptionsData.map((option) => (
                <TouchableOpacity
                  key={option.name}
                  style={[
                    styles.colorCircle,
                    { backgroundColor: option.hex },
                    selectedColorName === option.name && styles.colorCircleActive,
                  ]}
                  onPress={() => {
                    setSelectedColor(option.hex);
                    setSelectedColorName(option.name);
                  }}
                />
              ))}
            </View>
          </View>

          <View style={styles.importantRow}>
            <TouchableOpacity
              style={[styles.importantToggle, isImportant && styles.importantToggleActive]}
              onPress={() => setIsImportant((prev) => !prev)}
            >
              <Text style={[styles.importantText, isImportant && styles.importantTextActive]}>
                {"\u{1F4CC}"} Mark important
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.spacer} />
          <TouchableOpacity style={styles.resetButton} onPress={resetForm}>
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
        </ScrollView>
        <RichToolbar
          editor={editorRef}
          selectedIconTint="#1d4ed8"
          iconTint="#475569"
          actions={[
            actions.setBold,
            actions.setItalic,
            actions.setUnderline,
            actions.heading1,
            actions.heading3,
            actions.insertBulletsList,
            actions.insertOrderedList,
            actions.alignLeft,
            actions.alignCenter,
            actions.alignRight,
          ]}
          style={[styles.richToolbar, styles.floatingToolbar]}
          selectedButtonStyle={styles.toolbarButtonSelected}
          iconSize={20}
          iconMap={{
            [actions.setBold]: BoldIcon,
            [actions.setItalic]: ItalicIcon,
            [actions.setUnderline]: UnderlineIcon,
            [actions.heading1]: Heading1Icon,
            [actions.heading3]: Heading3Icon,
            [actions.alignLeft]: AlignLeftIcon,
            [actions.alignCenter]: AlignCenterIcon,
            [actions.alignRight]: AlignRightIcon,
            [actions.insertBulletsList]: BulletsIcon,
            [actions.insertOrderedList]: OrderedIcon,
          }}
        />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 10,
    backgroundColor: '#ffffff',
  },
  keyboardWrapper: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 220, // leave extra room for floating toolbar
    backgroundColor: '#ffffff',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#1d4ed8',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  titleInput: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  editorContainer: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    marginBottom: 16,
  },
  richEditor: {
    minHeight: 220,
    padding: 12,
  },
  colorSection: {
    marginBottom: 16,
  },
  colorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  colorPaletteRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 12,
  },
  colorCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  colorCircleActive: {
    borderWidth: 3,
    borderColor: '#1d4ed8',
  },
  importantRow: {
    marginBottom: 16,
  },
  importantToggle: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    alignSelf: 'flex-start',
  },
  importantToggleActive: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  importantText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '600',
  },
  importantTextActive: {
    color: '#ffffff',
  },
  spacer: {
    height: 20,
  },
  richToolbar: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f8fafc',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginTop: 12,
    marginBottom: 16,
    alignSelf: 'stretch',
    minHeight: 56,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  floatingToolbar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 48,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  selectedToolButton: {
    backgroundColor: '#dbeafe',
  },
  toolbarButtonSelected: {
    backgroundColor: '#dbeafe',
    borderRadius: 10,
  },
  toolbarIcon: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 6,
  },
  alignIcon: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    height: 20,
    justifyContent: 'center',
    gap: 2,
  },
  alignLine: {
    height: 3,
    borderRadius: 2,
    backgroundColor: '#0f172a',
    marginVertical: 1,
  },
  alignLeftIcon: {
    alignItems: 'flex-start',
  },
  alignCenterIcon: {
    alignItems: 'center',
  },
  alignRightIcon: {
    alignItems: 'flex-end',
  },
  alignLineWide: {
    width: 20,
    height: 2,
    backgroundColor: '#0f172a',
    borderRadius: 1,
  },
  alignLineMid: {
    width: 16,
    height: 2,
    backgroundColor: '#0f172a',
    borderRadius: 1,
  },
  alignLineNarrow: {
    width: 12,
    height: 2,
    backgroundColor: '#0f172a',
    borderRadius: 1,
  },
  listIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 4,
  },
  listBullet: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '800',
  },
  listLines: {
    gap: 2,
  },
  listLinesColumn: {
    gap: 2,
    justifyContent: 'center',
  },
  listLineWide: {
    width: 18,
    height: 2,
    backgroundColor: '#0f172a',
    borderRadius: 1,
  },
  listLineNarrow: {
    width: 12,
    height: 2,
    backgroundColor: '#0f172a',
    borderRadius: 1,
  },
  listNumbersColumn: {
    justifyContent: 'center',
    gap: 0,
    paddingTop: 1,
  },
  listNumberSmall: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '800',
    lineHeight: 14,
  },
  resetButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  resetButtonText: {
    color: '#0f172a',
    fontWeight: '600',
  },
});

export default NoteEditorScreen;








