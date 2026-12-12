import fs from 'fs';
import { NextResponse } from 'next/server';
import { getFirmwareByKey } from '@/lib/catalog';
import { resolveLocalFirmwareFile, verifyDownloadToken } from '@/lib/download';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token') || '';
  const check = verifyDownloadToken(token);

  if (!check.valid || !check.firmwareId || check.fileIndex === undefined) {
    if (check.expired) {
      return new NextResponse('Download link has expired (24-hour window elapsed).', { status: 410 });
    }
    return new NextResponse('Invalid or tampered download link.', { status: 403 });
  }

  const fw = getFirmwareByKey(check.firmwareId);
  const fileMeta = fw?.filesIncluded?.[check.fileIndex];
  const fileName = fileMeta?.name || 'firmware.bin';

  const localPath = resolveLocalFirmwareFile(check.firmwareId, check.fileIndex);
  if (localPath) {
    const buffer = fs.readFileSync(localPath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileName.replace(/"/g, '')}"`,
        'Content-Length': String(buffer.length),
        'Cache-Control': 'no-store',
      },
    });
  }

  if (fileMeta?.url && fileMeta.url.startsWith('http')) {
    const remote = await fetch(fileMeta.url);
    if (remote.ok) {
      const arr = await remote.arrayBuffer();
      return new NextResponse(Buffer.from(arr), {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${fileName.replace(/"/g, '')}"`,
          'Cache-Control': 'no-store',
        },
      });
    }
  }

  return new NextResponse('Firmware file unavailable.', { status: 404 });
}
