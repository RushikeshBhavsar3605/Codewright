type BotId = "index" | "citation" | "graph" | "trace" | "audit";

export type AllBotId = BotId | "docs" | "onboard" | "sre" | "refactor";

interface BotMascotProps {
  botId: AllBotId;
  className?: string;
}

export function BotMascot({ botId, className = "w-10 h-10" }: BotMascotProps) {
  const sharedClass = `${className} shrink-0`;

  switch (botId) {
    case "index":
      // Mint teal circle with tilted vertical pill eyes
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
      // Vivid purple tilted rounded square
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
      // Hot pink 4-lobe cloud blob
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
      // Electric blue rounded vertical squircle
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
      // Warm orange teardrop flame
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

    case "docs":
      // Emerald green horizontal capsule with happy arch eyes
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <rect x="3" y="9" width="34" height="22" rx="11" fill="#4ADE80" />
          <path
            d="M12.5 21.5C12.5 18.8 14.2 17.2 16 17.2C17.8 17.2 19.2 18.8 19.2 21.5"
            stroke="#121212"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M21 21.5C21 18.8 22.7 17.2 24.5 17.2C26.3 17.2 27.7 18.8 27.7 21.5"
            stroke="#121212"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "onboard":
      // Warm caramel circle tilted slightly right
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="17.5" fill="#9A683B" />
          <g transform="rotate(-10 20 20)">
            <rect
              x="14.2"
              y="14.5"
              width="3.5"
              height="8.8"
              rx="1.75"
              fill="#121212"
            />
            <rect
              x="21.8"
              y="14.5"
              width="3.5"
              height="8.8"
              rx="1.75"
              fill="#121212"
            />
          </g>
        </svg>
      );

    case "sre":
      // Crimson rounded square
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <rect x="5" y="5" width="30" height="30" rx="10" fill="#EF4444" />
          <rect
            x="14.5"
            y="16"
            width="3.5"
            height="8"
            rx="1.75"
            fill="#121212"
          />
          <rect x="22" y="16" width="3.5" height="8" rx="1.75" fill="#121212" />
        </svg>
      );

    case "refactor":
      // Amber dome shape tilted slightly
      return (
        <svg
          viewBox="0 0 40 40"
          className={sharedClass}
          fill="none"
          aria-hidden="true"
        >
          <g transform="rotate(-10 20 20)">
            <path
              d="M6 27C6 16.5 12.2 9.5 20 9.5C27.8 9.5 34 16.5 34 27C34 29.8 31.8 31.5 29 31.5H11C8.2 31.5 6 29.8 6 27Z"
              fill="#F59E0B"
            />
            <rect
              x="14.8"
              y="16.5"
              width="3.2"
              height="7.5"
              rx="1.6"
              fill="#121212"
            />
            <rect
              x="22"
              y="16.5"
              width="3.2"
              height="7.5"
              rx="1.6"
              fill="#121212"
            />
          </g>
        </svg>
      );
  }
}
