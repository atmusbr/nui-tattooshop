import { nextTick } from "vue";

function createTooltip(text) {
  const el = document.createElement("div");
  el.className =
    "fixed z-[9999] px-3 py-1 text-sm text-white bg-from/90 ring-1 ring-white/10 rounded-md whitespace-nowrap pointer-events-none opacity-0 transition-opacity duration-200";
  el.textContent = text;
  document.body.appendChild(el);
  return el;
}

function position(target, tooltip) {
  const targetRect = target.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();

  let left = targetRect.right + 8;
  let top = targetRect.top + targetRect.height / 2 - tooltipRect.height / 2;

  if (left + tooltipRect.width > window.innerWidth - 2) {
    left = targetRect.left - tooltipRect.width - 8;
  }
  if (left < 2) left = 2;
  if (top < 2) top = 2;
  if (top + tooltipRect.height > window.innerHeight - 2) {
    top = window.innerHeight - tooltipRect.height - 2;
  }

  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

async function show(el) {
  if (!el._tooltipInstance) return;
  const { tooltip } = el._tooltipInstance;
  tooltip.style.opacity = "1";
  await nextTick();
  position(el, tooltip);
}

function hide(el) {
  if (!el._tooltipInstance) return;
  const { tooltip, timeoutId } = el._tooltipInstance;
  if (timeoutId) {
    clearTimeout(timeoutId);
    el._tooltipInstance.timeoutId = null;
  }
  tooltip.style.opacity = "0";
}

export default {
  mounted(el, binding) {
    const options =
      typeof binding.value === "string"
        ? { text: binding.value, delay: 50 }
        : { delay: 50, ...binding.value };

    if (!options.text) return;

    const tooltip = createTooltip(options.text);
    const onEnter = () => {
      if (el._tooltipInstance?.timeoutId) {
        clearTimeout(el._tooltipInstance.timeoutId);
      }
      el._tooltipInstance.timeoutId = window.setTimeout(() => show(el), options.delay);
    };
    const onLeave = () => hide(el);

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el._tooltipInstance = {
      tooltip,
      timeoutId: null,
      cleanup: () => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        if (tooltip.parentNode) document.body.removeChild(tooltip);
        if (el._tooltipInstance?.timeoutId) clearTimeout(el._tooltipInstance.timeoutId);
      },
    };
  },
  updated(el, binding) {
    if (!el._tooltipInstance) return;
    const options = typeof binding.value === "string" ? { text: binding.value } : binding.value;
    el._tooltipInstance.tooltip.textContent = options.text;
  },
  unmounted(el) {
    if (!el._tooltipInstance) return;
    el._tooltipInstance.cleanup();
    delete el._tooltipInstance;
  },
};
