import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 0,
    paddingTop: 28,
  },
  header: {
    marginBottom: 24,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "400",
    color: "#1f2937",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  titleHighlight: {
    color: "#6366f1",
  },
  sectionHeader: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  upcomingList: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  sessionCardItem: {
    width: 320,
    marginRight: 12,
  },
  previewHeader: {
    marginVertical: 12,
  },
  previewRow: {
    flexDirection: "row",
    paddingBottom: 8,
  },
  previewChip: {
    marginRight: 8,
    borderWidth: 1,
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  previewChipActive: {
    borderColor: "#c7d2fe",
    backgroundColor: "#eef2ff",
  },
  previewChipInactive: {
    borderColor: "#e5e7eb",
    backgroundColor: "#f3f4f6",
  },
  previewChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  previewChipTextActive: {
    color: "#4f46e5",
  },
  previewChipTextInactive: {
    color: "#6b7280",
  },
});

export default styles;
