declare module "@env" {
  export const SUPABASE_URL: string;
  export const SUPABASE_KEY: string;
}

declare module "*.css" {
  const content: string;
  export default content;
}
