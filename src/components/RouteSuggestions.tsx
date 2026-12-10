import type { Route } from '../types';

interface RouteSuggestionsProps {
  chooseRoute(route: Route): void;
  disabled: boolean;
}

export function RouteSuggestions({
  chooseRoute,
  disabled,
}: RouteSuggestionsProps) {
  return (
    <div className="route-suggestions" aria-label="Suggested routes">
      <button
        type="button"
        className="route-suggestion"
        disabled={disabled}
        onClick={() => chooseRoute('summit')}
      >
        <img src="/alpine-trail.jpg" alt="" width="420" height="210" />
        <span>
          Summit ascent<small>Challenging climb to the summit · Ages 18+</small>
        </span>
      </button>

      <button
        type="button"
        className="route-suggestion"
        disabled={disabled}
        onClick={() => chooseRoute('valley')}
      >
        <img src="/valley-walk.jpg" alt="" width="420" height="210" />
        <span>
          Scenic valley walk
          <small>Easy trail with meadow and mountain views</small>
        </span>
      </button>
    </div>
  );
}
