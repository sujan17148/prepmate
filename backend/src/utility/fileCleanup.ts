import fs from 'fs/promises';

export const cleanupLocalFile = async (filepath: string) => {
  if (!filepath) return;

  try {
    await fs.unlink(filepath);
    console.log(`Local file deleted: ${filepath}`);
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error(`Failed to delete local file ${filepath}:`, err.message);
    } else {
      console.error(`Failed to delete local file ${filepath}:`, err);
    }
  }
};
