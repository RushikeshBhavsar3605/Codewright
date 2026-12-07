import type { BotId } from "@/lib/constants/auth-preview";

interface BotMascotProps {
  botId: BotId;
  className?: string;
}

export function BotMascot({ botId, className = "w-10 h-10" }: BotMascotProps) {
  const sharedClass = `${className} shrink-0`;

  switch (botId) {
    case "index":
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="17.5" fill="#52D1B8" />
          <g transform="rotate(-12 20 20)">
            <rect
              x="14.5"
              y="13.5"
              width="3.6"
              height="8.5"
              rx="1.8"
              fill="#121212"
            />
            <rect
              x="21.9"
              y="13.5"
              width="3.6"
              height="8.5"
              rx="1.8"
              fill="#121212"
            />
          </g>
        </svg>
      );

    case "citation":
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <g transform="rotate(-8 20 20)">
            <rect
              x="4.5"
              y="4.5"
              width="31"
              height="31"
              rx="9"
              fill="#9366F9"
            />
            <rect
              x="14.5"
              y="15.5"
              width="3.6"
              height="8.5"
              rx="1.8"
              fill="#121212"
            />
            <rect
              x="21.9"
              y="15.5"
              width="3.6"
              height="8.5"
              rx="1.8"
              fill="#121212"
            />
          </g>
        </svg>
      );

    case "graph":
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20 4C24.5 4 27.2 6.8 29.8 8.8C32.8 11.1 36 13.8 36 18.2C36 22.8 32.8 25.4 30.8 28.4C28.8 31.4 26.2 35.5 21.4 35.5C16.8 35.5 14.2 32.2 11.2 30.2C8.2 28.2 4 25.8 4 20.6C4 15.8 7.5 13 9.8 10.2C12.2 7.2 15.2 4 20 4Z"
            fill="#FA5B9D"
          />
          <rect
            x="14.5"
            y="15.5"
            width="3.5"
            height="8.2"
            rx="1.75"
            fill="#121212"
          />
          <rect
            x="22"
            y="15.5"
            width="3.5"
            height="8.2"
            rx="1.75"
            fill="#121212"
          />
        </svg>
      );

    case "trace":
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <rect x="6.5" y="4" width="27" height="32" rx="10" fill="#3B82F6" />
          <rect
            x="14.5"
            y="15"
            width="3.6"
            height="8.2"
            rx="1.8"
            fill="#121212"
          />
          <rect
            x="21.9"
            y="15"
            width="3.6"
            height="8.2"
            rx="1.8"
            fill="#121212"
          />
        </svg>
      );

    case "audit":
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20 3.5C20 3.5 34 15.2 34 24.5C34 31.8 27.8 36.5 20 36.5C12.2 36.5 6 31.8 6 24.5C6 15.2 20 3.5 20 3.5Z"
            fill="#F97316"
          />
          <rect
            x="14.8"
            y="19"
            width="3.4"
            height="8.2"
            rx="1.7"
            fill="#121212"
          />
          <rect
            x="21.8"
            y="19"
            width="3.4"
            height="8.2"
            rx="1.7"
            fill="#121212"
          />
        </svg>
      );
  }
}
