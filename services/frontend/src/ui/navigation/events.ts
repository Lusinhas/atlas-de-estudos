export function crossDocument(event: NavigateEvent) {
  return (
    event.canIntercept && !event.destination.sameDocument && !event.downloadRequest
  );
}

export function plainClick(event: MouseEvent) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !event.shiftKey
  );
}
