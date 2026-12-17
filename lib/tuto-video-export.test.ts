import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSeedTutoVideoProject,
  createBlankTutoSlide,
  type TutoSlideScene,
  type TutoVideoProject,
} from './tuto-video';
import {
  buildTutoExportVideoFilename,
  buildTutoVideoExportPlan,
  sanitizeFfmpegVirtualFilename,
} from './tuto-video-export';

function makeSlide(overrides: Partial<TutoSlideScene> = {}): TutoSlideScene {
  return {
    ...createBlankTutoSlide('points', 'en'),
    id: 'slide-1',
    durationSec: 5,
    transition: 'none',
    transitionDurationSec: 0,
    ...overrides,
  };
}

function makeProject(overrides: Partial<TutoVideoProject> = {}): TutoVideoProject {
  return {
    ...buildSeedTutoVideoProject('en', '2026-12-16T10:00:00.000Z'),
    slides: [
      makeSlide({ id: 's1', durationSec: 5 }),
      makeSlide({ id: 's2', durationSec: 6 }),
    ],
    ...overrides,
  };
}

test('sanitizeFfmpegVirtualFilename and buildTutoExportVideoFilename enforce safe filenames', () => {
  assert.equal(sanitizeFfmpegVirtualFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeFfmpegVirtualFilename('..\\.\\bad name?.mp4'), 'bad_name_.mp4');
  assert.equal(sanitizeFfmpegVirtualFilename('...'), 'media.bin');
  assert.equal(sanitizeFfmpegVirtualFilename('slide_0.png'), 'slide_0.png');

  assert.equal(
    buildTutoExportVideoFilename({ title: 'Démo Architecture Tuto 2026!', resolution: '1080p' }),
    'demo-architecture-tuto-2026-1080p.mp4'
  );
  assert.equal(
    buildTutoExportVideoFilename({ title: '   ', resolution: '720p' }),
    'tuto-video-720p.mp4'
  );
});

test('buildTutoVideoExportPlan throws when project has zero slides', () => {
  assert.throws(
    () => buildTutoVideoExportPlan(makeProject({ slides: [] })),
    /at least one slide/i
  );
});

test('buildTutoVideoExportPlan generates pure-slide concat filtergraph with anullsrc fallback', () => {
  const project = makeProject({ title: 'AI Architecture Tutorial' });
  const plan = buildTutoVideoExportPlan(project);

  assert.equal(plan.outputFilename, 'ai-architecture-tutorial-1080p.mp4');
  assert.equal(plan.virtualOutputPath, 'output.mp4');
  assert.deepEqual(plan.dimensions, { width: 1920, height: 1080 });
  assert.equal(plan.fps, 30);
  assert.equal(plan.totalDurationSec, 11);
  assert.equal(plan.hasTransparentCutouts, false);
  assert.equal(plan.slideInputs.length, 2);
  assert.equal(plan.videoInputs.length, 0);
  assert.equal(plan.voiceoverInputs.length, 0);
  assert.equal(plan.backgroundAudioInput, null);

  assert.match(plan.filterComplex, /\[0:v\]scale=1920:1080/);
  assert.match(plan.filterComplex, /\[1:v\]scale=1920:1080/);
  assert.match(plan.filterComplex, /anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=5/);
  assert.match(plan.filterComplex, /anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=6/);
  assert.match(plan.filterComplex, /\[v0\]\[a0\]\[v1\]\[a1\]concat=n=2:v=1:a=1\[vcat\]\[acat\]/);
  assert.ok(plan.args.includes('-loop'));
  assert.ok(plan.args.includes('+faststart'));
  assert.equal(plan.args[plan.args.indexOf('-c:v') + 1], 'libx264');
  assert.equal(plan.args[plan.args.indexOf('-c:a') + 1], 'aac');
});

test('buildTutoVideoExportPlan composites embedded video across match-video, clip-to-slide, and background-loop modes', () => {
  const project = makeProject({
    aspectRatio: '16:9',
    resolution: '1080p',
    slides: [
      makeSlide({
        id: 's-match',
        layout: 'visual',
        durationSec: 4,
        media: {
          kind: 'video',
          blobId: 'blob-v0',
          label: 'Terminal Demo',
          sourceDurationSec: 12,
          trimStartSec: 1.5,
          trimEndSec: 8,
          syncMode: 'match-video',
          fit: 'contain',
          volume: 0.9,
          muted: false,
          loop: false,
          hasAudio: true,
          fileExtension: 'mp4',
        },
      }),
      makeSlide({
        id: 's-clip',
        layout: 'points',
        durationSec: 10,
        media: {
          kind: 'video',
          blobId: 'blob-v1',
          label: 'Short Flow Clip',
          sourceDurationSec: 5,
          trimStartSec: 0,
          trimEndSec: 4,
          syncMode: 'clip-to-slide',
          fit: 'cover',
          volume: 1,
          muted: true,
          loop: false,
          hasAudio: true,
          fileExtension: 'webm',
        },
      }),
      makeSlide({
        id: 's-bg',
        layout: 'cover',
        durationSec: 7,
        media: {
          kind: 'video',
          blobId: 'blob-v2',
          label: 'Ambient Loop',
          sourceDurationSec: 4,
          trimStartSec: 0.5,
          trimEndSec: 4,
          syncMode: 'background-loop',
          fit: 'cover',
          volume: 0.5,
          muted: true,
          loop: true,
          hasAudio: false,
          fileExtension: 'mov',
        },
      }),
    ],
  });

  const plan = buildTutoVideoExportPlan(project);
  assert.equal(plan.hasTransparentCutouts, true);
  assert.deepEqual(plan.slideDurationsSec, [6.5, 10, 7]);
  assert.equal(plan.totalDurationSec, 23.5);
  assert.equal(plan.videoInputs.length, 3);
  assert.deepEqual(
    plan.videoInputs.map((v) => v.filename),
    ['vid_0.mp4', 'vid_1.webm', 'vid_2.mov']
  );

  // Slide 0 (input 0 = slide_0.png, input 1 = vid_0.mp4): unmuted audio mixed via amix, overlay compositing
  assert.match(plan.filterComplex, /\[1:v\]trim=start=1\.5:end=8,setpts=PTS-STARTPTS/);
  assert.match(plan.filterComplex, /\[vunder0\]\[s0\]overlay=0:0:shortest=1,format=yuv420p\[v0\]/);
  assert.match(plan.filterComplex, /\[1:a\]atrim=start=1\.5:end=8/);
  assert.match(plan.filterComplex, /\[asil0\]\[va0\]amix=inputs=2:duration=first/);

  // Slide 1 (input 2 = slide_1.png, input 3 = vid_1.webm): muted -> anullsrc, clip shorter than 10s -> tpad clone
  assert.match(plan.filterComplex, /\[3:v\]trim=start=0:end=4,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=6/);
  assert.doesNotMatch(plan.filterComplex, /\[3:a\]/);

  // Slide 2 (input 4 = slide_2.png, input 5 = vid_2.mov): background-loop -> -stream_loop -1, cover crop, full canvas
  assert.ok(plan.args.includes('-stream_loop'));
  assert.match(plan.filterComplex, /\[5:v\]trim=duration=7,setpts=PTS-STARTPTS,scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080/);
});

test('buildTutoVideoExportPlan mixes per-slide voiceover, video audio, and ducked continuous background audio', () => {
  const project = makeProject({
    slides: [
      makeSlide({
        id: 's0',
        durationSec: 6,
        media: {
          kind: 'video',
          blobId: 'v0',
          label: 'Clip',
          sourceDurationSec: 6,
          trimStartSec: 0,
          trimEndSec: 6,
          syncMode: 'match-video',
          fit: 'contain',
          volume: 0.4,
          muted: false,
          loop: false,
          hasAudio: true,
        },
        voiceover: {
          blobId: 'vo0',
          label: 'narration-1.wav',
          durationSec: 5.5,
          volume: 1,
          fileExtension: 'wav',
        },
      }),
      makeSlide({
        id: 's1',
        durationSec: 4,
        voiceover: null,
      }),
    ],
    backgroundAudio: {
      blobId: 'bg1',
      label: 'ambient.mp3',
      durationSec: 45,
      volume: 0.3,
      duckedVolume: 0.1,
      fadeOutSec: 2,
      loop: true,
      fileExtension: 'mp3',
    },
  });

  const plan = buildTutoVideoExportPlan(project);
  assert.equal(plan.voiceoverInputs.length, 1);
  assert.equal(plan.voiceoverInputs[0].filename, 'vo_0.wav');
  assert.equal(plan.backgroundAudioInput?.filename, 'bg_audio.mp3');

  // Slide 0 mixes [asil0] + [va0] + [voa0] (inputs=3)
  assert.match(plan.filterComplex, /\[asil0\]\[va0\]\[voa0\]amix=inputs=3:duration=first:dropout_transition=0:normalize=0\[a0\]/);
  // Slide 1 falls back to anullsrc
  assert.match(plan.filterComplex, /anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=4,asetpts=PTS-STARTPTS\[a1\]/);
  // Background audio ducks during [0, 6] and fades out at t=8
  assert.match(plan.filterComplex, /volume=0\.300,volume=0\.333:enable='between\(t,0,6\)'/);
  assert.match(plan.filterComplex, /afade=t=out:st=8:d=2\[abg\]/);
  assert.match(plan.filterComplex, /\[acat\]\[abg\]amix=inputs=2:duration=first:dropout_transition=0:normalize=0\[aout\]/);
});

test('buildTutoVideoExportPlan handles xfade transitions, mixed transitions, and encoder options', () => {
  const project = makeProject({
    aspectRatio: '9:16',
    resolution: '720p',
    slides: [
      makeSlide({ id: 's0', durationSec: 5, transition: 'fade', transitionDurationSec: 0.5 }),
      makeSlide({ id: 's1', durationSec: 5, transition: 'none', transitionDurationSec: 0 }),
      makeSlide({ id: 's2', durationSec: 5, transition: 'slideleft', transitionDurationSec: 0.4 }),
    ],
  });

  const plan = buildTutoVideoExportPlan(project, {
    preset: 'superfast',
    crf: 20,
    audioBitrate: '192k',
    fps: 60,
    faststart: false,
  });

  assert.deepEqual(plan.dimensions, { width: 720, height: 1280 });
  assert.equal(plan.fps, 60);
  assert.deepEqual(plan.transitionDurationsSec, [0.5, 0]);
  assert.equal(plan.totalDurationSec, 14.5);
  assert.match(plan.filterComplex, /\[v0\]\[v1\]xfade=transition=fade:duration=0\.5:offset=4\.5\[vx1\]/);
  assert.match(plan.filterComplex, /\[v0\]\[a0\]|\[vx1\]\[ax1\]\[v2\]\[a2\]concat=n=2:v=1:a=1\[vcat\]\[acat\]/);
  assert.equal(plan.args[plan.args.indexOf('-preset') + 1], 'superfast');
  assert.equal(plan.args[plan.args.indexOf('-crf') + 1], '20');
  assert.equal(plan.args[plan.args.indexOf('-b:a') + 1], '192k');
  assert.equal(plan.args.includes('+faststart'), false);

  // Disabling transitions globally falls back to straight concat
  const noFadePlan = buildTutoVideoExportPlan(project, { transitionsEnabled: false });
  assert.equal(noFadePlan.totalDurationSec, 15);
  assert.doesNotMatch(noFadePlan.filterComplex, /xfade=/);
  assert.match(noFadePlan.filterComplex, /concat=n=3:v=1:a=1\[vcat\]\[acat\]/);
});

test('buildTutoVideoExportPlan handles in-browser recorded .webm voiceover tracks cleanly', () => {
  const project = makeProject({
    slides: [
      makeSlide({
        id: 's-mic',
        durationSec: 4.5,
        voiceover: {
          blobId: 'vo-mic-1',
          label: 'Mic take 1 (00:04)',
          durationSec: 4.2,
          volume: 0.95,
          fileExtension: 'webm',
        },
      }),
    ],
  });

  const plan = buildTutoVideoExportPlan(project);
  assert.equal(plan.voiceoverInputs.length, 1);
  assert.equal(plan.voiceoverInputs[0].filename, 'vo_0.webm');
  assert.match(
    plan.filterComplex,
    /\[1:a\]atrim=duration=4\.5,asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=0\.950\[voa0\]/
  );
  assert.match(
    plan.filterComplex,
    /\[asil0\]\[voa0\]amix=inputs=2:duration=first:dropout_transition=0:normalize=0\[a0\]/
  );
});
