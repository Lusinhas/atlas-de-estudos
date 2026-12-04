export function hasControl(value: string) {
  for (let index = 0; index < value.length; index++) {
    if (value.charCodeAt(index) < 32) {
      return true;
    }
  }

  return false;
}
