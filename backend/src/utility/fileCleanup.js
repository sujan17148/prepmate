import fs from 'fs/promises';

export const cleanupLocalFile = async (filepath) => {
  if (!filepath) return;

  try {
    await fs.unlink(filepath);
    console.log(`Local file deleted: ${filepath}`);
  } catch (err) {
    // Log, but don’t throw
    console.error(`Failed to delete local file ${filepath}:`, err.message);
  }
};
