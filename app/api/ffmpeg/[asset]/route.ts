import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const ALLOWED_ASSETS = new Map<
  string,
  { contentType: string; pkgDir: [string, string] }
>([
  [
    'ffmpeg-core.js',
    { contentType: 'application/javascript; charset=utf-8', pkgDir: ['@ffmpeg', 'core'] },
  ],
  [
    'ffmpeg-core.wasm',
    { contentType: 'application/wasm', pkgDir: ['@ffmpeg', 'core'] },
  ],
  [
    'worker.js',
    { contentType: 'application/javascript; charset=utf-8', pkgDir: ['@ffmpeg', 'ffmpeg'] },
  ],
  [
    'const.js',
    { contentType: 'application/javascript; charset=utf-8', pkgDir: ['@ffmpeg', 'ffmpeg'] },
  ],
  [
    'errors.js',
    { contentType: 'application/javascript; charset=utf-8', pkgDir: ['@ffmpeg', 'ffmpeg'] },
  ],
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ asset: string }> }
) {
  const { asset } = await context.params;
  const spec = ALLOWED_ASSETS.get(asset);
  if (!spec) {
    return NextResponse.json({ error: 'Unknown FFmpeg core asset' }, { status: 404 });
  }

  const publicPath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    'public',
    'ffmpeg',
    asset
  );
  const nodeModulesPath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    'node_modules',
    ...spec.pkgDir,
    'dist',
    'esm',
    asset
  );

  try {
    let buffer: Buffer;
    try {
      buffer = await fs.readFile(publicPath);
    } catch {
      buffer = await fs.readFile(nodeModulesPath);
    }
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': spec.contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'FFmpeg core asset unavailable' }, { status: 404 });
  }
}
