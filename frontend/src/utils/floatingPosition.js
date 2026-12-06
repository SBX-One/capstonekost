/**
 * Compute fixed-position style for a dropdown relative to its trigger.
 * @param {DOMRect} triggerRect
 * @param {number} contentHeight
 * @param {{gap?: number, margin?: number, maxHeight?: number, minHeight?: number, width?: number|null}} [options]
 * @returns {object} Style object.
 */
export const computeFloatingStyle = (triggerRect, contentHeight, options = {}) => {
    const { gap = 6, margin = 8, maxHeight = 240, minHeight = 96, width = null } = options;

    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;

    const spaceBelow = viewportHeight - triggerRect.bottom - gap - margin;
    const spaceAbove = triggerRect.top - gap - margin;
    const desiredHeight = Math.min(contentHeight || maxHeight, maxHeight);

    const shouldFlip = spaceBelow < desiredHeight && spaceAbove > spaceBelow;
    const available = shouldFlip ? spaceAbove : spaceBelow;
    const panelMaxHeight = Math.max(Math.min(maxHeight, available), Math.min(minHeight, available > 0 ? available : minHeight));

    const panelWidth = Math.min(width ?? triggerRect.width, viewportWidth - margin * 2);
    const left = Math.min(Math.max(triggerRect.left, margin), viewportWidth - panelWidth - margin);

    const vertical = shouldFlip ? { bottom: `${viewportHeight - triggerRect.top + gap}px` } : { top: `${triggerRect.bottom + gap}px` };

    return {
        ...vertical,
        left: `${left}px`,
        width: `${panelWidth}px`,
        maxHeight: `${panelMaxHeight}px`,
    };
};
