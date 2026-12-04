// Shared Presentation-only empty state. No visible explanatory text.
export default function EmptyStep(){
 return <div className="pr-empty-step" role="img" aria-label="No available data"><svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M8 8L28 28M28 8L8 28" stroke="#000" strokeWidth="6" strokeLinecap="round"/></svg></div>;
}
