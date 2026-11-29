/** A line needs a few points to say anything about a trend. With one or two, the drawing is a lone dot, or one straight
 * stroke on an axis whose two ends read the same time: it says nothing and looks broken, so the card says what is true
 * instead. A plain module (not the chart's own file) so that a server page and the client chart agree on the number. */
export const MIN_POINTS_FOR_A_LINE = 3;
