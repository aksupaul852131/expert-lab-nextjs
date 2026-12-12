import React from 'react';

function formatMcuLines(mcu: string): [string, string] {
  const u = String(mcu || '').trim().toUpperCase();
  if (!u) return ['MCU', ''];
  if (u.length <= 7) return [u, ''];
  let m = u.match(/^(TMS320F)([0-9A-Z]+)/);
  if (m) return [m[1], m[2].slice(0, 8)];
  m = u.match(/^(R5F[0-9]{2,3}|R7F[0-9A-Z]{2}|STM32[A-Z0-9]{2}|TMPM[0-9]{3}|MN103[A-Z]?|IMC300A)[_-]?([A-Z0-9]+)/);
  if (m) return [m[1], m[2].slice(0, 8)];
  const mid = Math.ceil(u.length / 2);
  return [u.slice(0, mid), u.slice(mid, mid + 8)];
}

interface McuChipSvgProps {
  mcu: string;
  uid?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function McuChipSvg({ mcu, uid = 'el', size = 'md' }: McuChipSvgProps) {
  const u = String(mcu || '').trim().toUpperCase();
  const id = `${String(uid).replace(/[^a-zA-Z0-9_-]/g, '')}_${size}`;
  const dim = size === 'lg' ? 148 : size === 'sm' ? 46 : 108;
  const [l1, l2] = formatMcuLines(u);

  const is8Pin = /^(24C|25C|93C|AT24|HN58|W25Q)/.test(u);
  const is30Pin = /^(TMPM375|R5F102|78F1201)/.test(u);

  let pinsPerSide = 12;
  if (/^(R5F566TAB|R5F566TEB|R5F66TEB|R5F562TAD|R5F562T7DDFP|R5F562TA|R5F562T$|R5F566T$|TMPM370|R5F7149)/.test(u)) {
    pinsPerSide = 25;
  } else if (/^(TMS320F28035PNT|TMS320F28034PNT|R5F101MG|R5F101MH|R5F566TEADFN)/.test(u)) {
    pinsPerSide = 20;
  } else if (/^(TMS320F280025PMS|TMS320F28035|TMS320F28034|IMC300|R5F524T8|R5F523T5ADFM|R5F562T7DDFK|R5F100L|R5F104LH|STM32F303R|MN103|RF524|RFF524|R5DF524)/.test(u)) {
    pinsPerSide = 16;
  } else if (/^(R5F104J)/.test(u)) {
    pinsPerSide = 13;
  } else if (/^(R5F100F|TMPM374)/.test(u)) {
    pinsPerSide = 11;
  } else if (/^(R5F104B|STM32G030K|R5F100A|R7F0C90)/.test(u)) {
    pinsPerSide = 8;
  }

  return (
    <svg className="el-mcu-svg" viewBox="0 0 120 120" width={dim} height={dim} aria-hidden="true">
      <defs>
        <linearGradient id={`icBody_${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a2f36" />
          <stop offset="50%" stopColor="#171a1f" />
          <stop offset="100%" stopColor="#0b0d10" />
        </linearGradient>
        <linearGradient id={`icPinV_${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6b7280" />
          <stop offset="45%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#9ca3af" />
        </linearGradient>
        <linearGradient id={`icPinH_${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6b7280" />
          <stop offset="45%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#9ca3af" />
        </linearGradient>
        <filter id={`icShadow_${id}`} x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>
      </defs>

      {is8Pin ? (
        <g filter={`url(#icShadow_${id})`}>
          {[0, 1, 2, 3].map((i) => {
            const y = 31 + i * 17;
            return (
              <React.Fragment key={i}>
                <rect x="17" y={y} width="17" height="7" rx="1.2" fill={`url(#icPinH_${id})`} stroke="#4b5563" strokeWidth="0.6" />
                <rect x="86" y={y} width="17" height="7" rx="1.2" fill={`url(#icPinH_${id})`} stroke="#4b5563" strokeWidth="0.6" />
              </React.Fragment>
            );
          })}
          <rect x="34" y="18" width="52" height="84" rx="5" fill={`url(#icBody_${id})`} stroke="#2e343d" strokeWidth="1.4" />
          <rect x="37" y="21" width="46" height="78" rx="3.5" fill="none" stroke="#2c323b" strokeWidth="0.7" />
          <path d="M52 18 A8 8 0 0 0 68 18" fill="#0d0f12" stroke="#2a3038" strokeWidth="0.8" />
          <circle cx="43" cy="29" r="2.6" fill="#0a0c0e" stroke="#2d333c" strokeWidth="0.8" />
          {l2 ? (
            <>
              <text x="60" y="57" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700">{l1}</text>
              <text x="60" y="69" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700">{l2}</text>
            </>
          ) : (
            <text x="60" y="63" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700">{l1}</text>
          )}
        </g>
      ) : is30Pin ? (
        <g filter={`url(#icShadow_${id})`}>
          {Array.from({ length: 15 }, (_, i) => {
            const y = Number((19 + i * 5.6).toFixed(2));
            return (
              <React.Fragment key={i}>
                <rect x="16" y={y} width="15" height="2.6" rx="0.5" fill={`url(#icPinH_${id})`} stroke="#4b5563" strokeWidth="0.4" />
                <rect x="89" y={y} width="15" height="2.6" rx="0.5" fill={`url(#icPinH_${id})`} stroke="#4b5563" strokeWidth="0.4" />
              </React.Fragment>
            );
          })}
          <rect x="31" y="13" width="58" height="94" rx="4.5" fill={`url(#icBody_${id})`} stroke="#2e343d" strokeWidth="1.4" />
          <path d="M52 13 A8 8 0 0 0 68 13" fill="#0d0f12" stroke="#2a3038" strokeWidth="0.8" />
          <circle cx="40" cy="23" r="2.6" fill="#0a0c0e" stroke="#2d333c" strokeWidth="0.8" />
          {l2 ? (
            <>
              <text x="60" y="57" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700">{l1}</text>
              <text x="60" y="69" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700">{l2}</text>
            </>
          ) : (
            <text x="60" y="63" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">{l1}</text>
          )}
        </g>
      ) : (
        <g filter={`url(#icShadow_${id})`}>
          {Array.from({ length: pinsPerSide }, (_, i) => {
            const bodyStart = 22;
            const bodySize = 76;
            const span = 62;
            const step = span / (pinsPerSide - 1);
            const pinThick = pinsPerSide >= 24 ? 1.4 : pinsPerSide >= 18 ? 1.8 : pinsPerSide >= 14 ? 2.2 : pinsPerSide >= 10 ? 2.8 : 3.6;
            const startPos = bodyStart + (bodySize - span) / 2;
            const pos = Number((startPos + i * step - pinThick / 2).toFixed(2));
            return (
              <React.Fragment key={i}>
                <rect x={pos} y="10" width={pinThick} height="12" rx="0.6" fill={`url(#icPinV_${id})`} stroke="#4b5563" strokeWidth="0.35" />
                <rect x={pos} y="98" width={pinThick} height="12" rx="0.6" fill={`url(#icPinV_${id})`} stroke="#4b5563" strokeWidth="0.35" />
                <rect x="10" y={pos} width="12" height={pinThick} rx="0.6" fill={`url(#icPinH_${id})`} stroke="#4b5563" strokeWidth="0.35" />
                <rect x="98" y={pos} width="12" height={pinThick} rx="0.6" fill={`url(#icPinH_${id})`} stroke="#4b5563" strokeWidth="0.35" />
              </React.Fragment>
            );
          })}
          <rect x="22" y="22" width="76" height="76" rx="5.5" fill={`url(#icBody_${id})`} stroke="#2e343d" strokeWidth="1.5" />
          <rect x="26" y="26" width="68" height="68" rx="3.5" fill="none" stroke="#2c323b" strokeWidth="0.8" />
          <circle cx="32.5" cy="32.5" r="2.7" fill="#0a0c0e" stroke="#2d333c" strokeWidth="0.9" />
          {l2 ? (
            <>
              <text x="60" y="56" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="9.2" fontWeight="700" letterSpacing="0.3">{l1}</text>
              <text x="60" y="69" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" letterSpacing="0.3">{l2}</text>
            </>
          ) : (
            <text x="60" y="63" textAnchor="middle" fill="#f3f4f6" fontFamily="JetBrains Mono, monospace" fontSize="10.2" fontWeight="700" letterSpacing="0.3">{l1}</text>
          )}
        </g>
      )}
    </svg>
  );
}
