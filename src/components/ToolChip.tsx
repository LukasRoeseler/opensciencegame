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
