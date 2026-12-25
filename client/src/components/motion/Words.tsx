/** Text whose words light up on scroll (see SiteMotion). Real spaces keep it normal text for readers and search. */
export default function Words({ children, className }: { children: string; className?: string }) {
  return (
    <p data-words className={className}>
      {children.split(' ').flatMap((word, i) => [i > 0 && ' ', <span key={i} className="inline-block">{word}</span>])}
    </p>
  );
}
