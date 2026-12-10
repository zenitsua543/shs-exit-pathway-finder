import { NextRequest, NextResponse } from 'next/server';
import { STATIC_ZIP_FILENAME } from '../../../utils/projectExportManifest';
import {
  buildProjectZipBuffer,
  readProjectExportFiles,
} from '../../../utils/projectExportServer';

const ROOT_DIR = process.cwd();

export async function GET(req: NextRequest) {
  const format = req.nextUrl.searchParams.get('format');
  if (format === 'zip') {
    const { archive } = await buildProjectZipBuffer(ROOT_DIR);
    return new NextResponse(Buffer.from(archive), {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${STATIC_ZIP_FILENAME}"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  const { files, skippedPaths } = await readProjectExportFiles(ROOT_DIR);
  return NextResponse.json({ files, skippedPaths });
}
