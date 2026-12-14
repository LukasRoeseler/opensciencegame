import type { CSSProperties, HTMLAttributes } from 'react';
import { TOOLS, type ToolId } from '../data/tools';

interface Props extends HTMLAttributes<HTMLDivElement> {
  id: ToolId;
  on?: boolean;
  small?: boolean;
}

export function ToolChip({ id, on = false, small = false, className = '', style, ...rest }: Props) {
  const tool = TOOLS[id];
  const Icon = tool.icon;
  return (
    <div
      className={`tool ${on ? 'on' : ''} ${className}`}
      style={{ '--c': tool.color, ...style } as CSSProperties}
      {...rest}
    >
      <div
        className={`tool-face flex flex-col items-center justify-center ${
          small ? 'h-[46px] w-[64px] gap-0.5' : 'h-[58px] gap-1 px-1'
        }`}
      >
        <Icon size={small ? 18 : 22} strokeWidth={2.25} aria-hidden />
        <span className={`f-cond leading-none ${small ? 'text-[9px]' : 'text-[10px] sm:text-[11px]'}`}>
          {tool.label}
        </span>
      </div>
    </div>
  );
}

/** Rule of thumb + "when do I use which tool" list for one day. */
export function ToolGuide({ rule, tools }: { rule: string; tools: ToolId[] }) {
  return (
    <div>
      <div className="mb-3 rounded-md bg-[#f6dd6c] px-3 py-2 text-[14px] font-semibold leading-snug text-[#2a240c]">
        <span className="f-cond mr-1.5 text-[12px]">Merke</span>
        {rule}
      </div>
      {tools.map((id, i) => (
        <div
          key={id}
          className="note-in flex items-center gap-3 border-b border-white/10 py-2 last:border-0"
          style={{ '--d': `${0.1 + i * 0.06}s` } as CSSProperties}
        >
          <ToolChip id={id} small className="shrink-0" />
          <div className="min-w-0">
            <div className="text-[14px] font-semibold leading-snug text-[#efe8d8] sm:text-[15px]">{TOOLS[id].problem}</div>
            <div className="mt-0.5 text-[12.5px] leading-snug text-[#9fb0aa] sm:text-[13px]">→ {TOOLS[id].desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
