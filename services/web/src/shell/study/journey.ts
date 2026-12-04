interface Reading {
  course: string;
  id: string;
}

interface Transition {
  fromLessonId: string;
  toLessonId: string;
}

export class ReadingJourney {
  private last: Reading | null = null;
  private pending?: Transition;

  visit(reading: Reading | null) {
    if (reading?.id === this.last?.id && reading?.course === this.last?.course) {
      return;
    }

    this.pending =
      reading && this.last && reading.id !== this.last.id
        ? { fromLessonId: this.last.id, toLessonId: reading.id }
        : undefined;
    this.last = reading;
  }

  take(course: string, id?: string) {
    if (!id || this.last?.course !== course || this.pending?.toLessonId !== id) {
      return;
    }

    const turn = this.pending;
    this.pending = undefined;

    return turn;
  }
}
