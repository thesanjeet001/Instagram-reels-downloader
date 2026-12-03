import { ImageResponse } from 'next/og';

export const alt = 'Reel Downloader — Instagram Reels preview and authorized download tool';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          background: 'linear-gradient(135deg, #f7f5ff 0%, #ffffff 52%, #ede9fe 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #5b21b6 0%, #8b5cf6 58%, #c084fc 100%)',
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                marginLeft: 4,
                borderTop: '13px solid transparent',
                borderBottom: '13px solid transparent',
                borderLeft: '20px solid #ffffff',
              }}
            />
          </div>
          <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#4c1d95' }}>
            Reel Downloader
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: 78,
              fontWeight: 800,
              color: '#0a1128',
              letterSpacing: -2,
              lineHeight: 1.1,
            }}
          >
            Instagram Reels Downloader
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 22,
              fontSize: 30,
              color: '#5a6480',
              lineHeight: 1.4,
              maxWidth: 900,
            }}
          >
            Preview public Reels. Download only media you own or have permission to save.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 22,
            color: '#5a6480',
          }}
        >
          <span>Official Instagram oEmbed preview · No login required</span>
          <span style={{ color: '#6d28d9', fontWeight: 600 }}>reel-downloader</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
