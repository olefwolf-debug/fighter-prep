// Merkt sich, dass der Trainingsplan gerade zum Kalender umblättert. Nur dann dreht sich der Kalender herein,
// nicht wenn er über die Leiste unten geöffnet wird.
let toCalendar = false;

export const startFlipToCalendar = () => {
  toCalendar = true;
};
export const takeFlipToCalendar = () => {
  const was = toCalendar;
  toCalendar = false;
  return was;
};
