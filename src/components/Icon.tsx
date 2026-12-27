const icons = {
  share: <path d="M12 15V3M7.5 7L12 3L16.5 7M6 11H4.5V21H19.5V11H18" />,
  mail: <path d="M3 5.5H21V18.5H3ZM3.5 6.5L12 13L20.5 6.5" />,
  menu: <path d="M4 6.5H20M4 12H20M4 17.5H20" />,
  settings: <><path d="M3 7H11M17 7H21M3 17H7M13 17H21" /><circle cx="14" cy="7" r="3" /><circle cx="10" cy="17" r="3" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none" /></>,
  video: <path d="M12 3V15M7 10.5L12 15.5L17 10.5M4 20.5H20" />,
  link: <path d="M10 14A4.5 4.5 0 0 0 16.4 14L19.7 10.7A4.5 4.5 0 0 0 13.3 4.3L12 5.6M14 10A4.5 4.5 0 0 0 7.6 10L4.3 13.3A4.5 4.5 0 0 0 10.7 19.7L12 18.4" />,
  play: <path d="M8 5L19 12L8 19Z" fill="currentColor" />,
  pause: <path d="M8.5 6V18M15.5 6V18" strokeWidth="4" />,
  mixer: <><path d="M6 3V9M6 14V21M12 3V13M12 18V21M18 3V6M18 11V21" /><circle cx="6" cy="11.5" r="2.5" /><circle cx="12" cy="15.5" r="2.5" /><circle cx="18" cy="8.5" r="2.5" /></>,
  volume: <path d="M3.5 9.5V14.5H7.5L12.5 19V5L7.5 9.5ZM16 8.5A5 5 0 0 1 16 15.5M18.8 5.8A9 9 0 0 1 18.8 18.2" />,
  done: <path d="M4 12.5L10 18.5L20 6.5" />,
};

export const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {icons[name]}
  </svg>
);
