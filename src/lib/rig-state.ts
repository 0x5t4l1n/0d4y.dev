/** What the page asks of the model. Scroll timelines write here, the renderer reads it. */
export const createState = () => ({
  /** Drops in when the page opens. */
  intro: 0,
  leave: 0,
  /** The camera moves in and the modules come apart. */
  enter: 0,
  /** 0 to 4: the whole part counts modules already in register with their copy. */
  pick: 0,
  open: 0,
  contact: 0,
  spin: 0,
});
export type RigState = ReturnType<typeof createState>;
