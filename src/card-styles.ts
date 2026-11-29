import { css } from "lit";
import { backgroundStyles } from "./backgrounds/scenes";
import { seasonalStyles } from "./seasonal/styles";

export const cardStyles = [
  backgroundStyles,
  seasonalStyles,
  css`
    :host {
      display: block;
    }
    ha-card {
      position: relative;
      overflow: hidden;
    }
    ha-card.has-bg {
      color: #fff;
      --primary-text-color: #fff;
      --secondary-text-color: rgba(255, 255, 255, 0.85);
    }
    .content {
      position: relative;
      z-index: 1;
      padding: 16px;
    }
    .pad {
      padding: 16px;
    }
    .empty {
      opacity: 0.75;
      text-align: center;
      font-size: 0.95rem;
    }
    .warn {
      opacity: 0.9;
      font-size: 0.9rem;
    }
    .section + .section {
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid
        color-mix(in srgb, currentColor 18%, transparent);
    }
    .forecast-tabs {
      display: inline-flex;
      gap: 2px;
      margin: 0 0 12px;
      padding: 3px;
      border-radius: 999px;
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    .forecast-tab {
      margin: 0;
      padding: 5px 14px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 600;
      line-height: 1.2;
      opacity: 0.75;
      cursor: pointer;
    }
    .forecast-tab:hover {
      opacity: 1;
    }
    .forecast-tab.is-active {
      background: color-mix(in srgb, currentColor 20%, transparent);
      opacity: 1;
    }
    .forecast-tab:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 1px;
    }
    /* Both panels share one grid cell: the area is as tall as the taller
       forecast, so switching tabs never resizes the card. */
    .forecast-tabs-panels {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }
    .forecast-tab-panel {
      grid-area: 1 / 1;
      min-width: 0;
    }
    .forecast-tab-panel.is-hidden {
      visibility: hidden;
      pointer-events: none;
    }
    /* Each panel fills the shared cell; the chart absorbs the extra height in
       the shorter forecast. Its normal height is the flex basis and never
       shrinks, so the tallest tab keeps its default chart. */
    .forecast-tabs-panels .forecast-tab-panel,
    .forecast-tabs-panels .forecast,
    .forecast-tabs-panels .forecast-scroll-inner {
      display: flex;
      flex-direction: column;
    }
    .forecast-tabs-panels .forecast,
    .forecast-tabs-panels .forecast-scroll-inner {
      flex: 1 1 auto;
    }
    .forecast-tabs-panels .chart-wrap {
      flex: 1 0 auto;
      min-height: 0;
    }
    .section-header + .section {
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }
    .section-current {
      container-type: inline-size;
      container-name: current;
    }
    .main {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .action-target {
      cursor: pointer;
    }
    ha-card.layout-compact .main {
      gap: 10px;
    }
    ha-card.layout-compact .main-icon {
      width: 72px;
      height: 72px;
    }
    ha-card.layout-compact .temp {
      font-size: 2rem;
    }
    ha-card.layout-compact .chart-wrap {
      height: 150px;
    }
    ha-card.layout-minimal .main {
      gap: 8px;
    }
    ha-card.layout-minimal .main-icon {
      width: 56px;
      height: 56px;
    }
    ha-card.layout-minimal .temp {
      font-size: 1.75rem;
    }
    ha-card.layout-minimal .condition {
      font-size: 0.85rem;
    }
    ha-card.layout-minimal .location {
      font-size: 0.95rem;
    }
    ha-card.layout-minimal .details {
      margin-top: 10px;
      font-size: 0.82rem;
    }
    ha-card.layout-minimal .details-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 8px;
      row-gap: 6px;
    }
    ha-card.layout-minimal .details-smart {
      column-gap: 10px;
      row-gap: 6px;
    }
    ha-card.layout-minimal .detail-icon {
      width: 22px;
      height: 22px;
    }
    ha-card.layout-minimal .chart-wrap {
      height: 130px;
    }
    .location {
      font-size: 1.05rem;
      font-weight: 600;
      opacity: 0.95;
    }
    .alerts-strip {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      margin-top: 12px;
      margin-bottom: 0;
      padding: 8px 10px;
      border: 1px solid color-mix(in srgb, var(--vk-alert-accent, #f59e0b) 70%, transparent);
      border-radius: 8px;
      background: color-mix(
        in srgb,
        var(--vk-alert-accent, #f59e0b) 38%,
        var(--card-background-color, #fff) 40%
      );
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
      box-sizing: border-box;
    }
    .section-current .alerts-strip + .details {
      margin-top: 12px;
    }
    .daily-link-row,
    .daily-link-wrap {
      margin-top: 10px;
    }
    .daily-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin: 0;
      padding: 0;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.88rem;
      font-weight: 600;
      line-height: 1.3;
      opacity: 0.85;
      cursor: pointer;
      text-align: left;
    }
    .daily-link:hover,
    .daily-link:focus-visible {
      opacity: 1;
      text-decoration: underline;
      outline: none;
    }
    .daily-link-chevron {
      opacity: 0.7;
      font-size: 1.05em;
      line-height: 1;
      text-decoration: none;
    }
    .vk-modal .daily-modal-body {
      overflow-x: hidden;
    }
    .vk-modal .daily-modal-body .forecast {
      margin: 0;
    }
    .alerts-strip:hover,
    .alerts-strip:focus-visible {
      background: color-mix(
        in srgb,
        var(--vk-alert-accent, #f59e0b) 48%,
        var(--card-background-color, #fff) 30%
      );
      outline: none;
    }
    .alerts-strip.sev-green {
      --vk-alert-accent: #22c55e;
    }
    .alerts-strip.sev-yellow {
      --vk-alert-accent: #eab308;
    }
    .alerts-strip.sev-orange {
      --vk-alert-accent: #f97316;
    }
    .alerts-strip.sev-red {
      --vk-alert-accent: #ef4444;
    }
    .alerts-strip.sev-unknown {
      --vk-alert-accent: #94a3b8;
    }
    ha-card.has-bg .alerts-strip {
      background: color-mix(
        in srgb,
        var(--vk-alert-accent, #f59e0b) 42%,
        rgba(0, 0, 0, 0.4)
      );
      border-color: color-mix(
        in srgb,
        var(--vk-alert-accent, #f59e0b) 80%,
        #fff
      );
    }
    ha-card.has-bg .alerts-strip:hover,
    ha-card.has-bg .alerts-strip:focus-visible {
      background: color-mix(
        in srgb,
        var(--vk-alert-accent, #f59e0b) 52%,
        rgba(0, 0, 0, 0.35)
      );
    }
    .alerts-strip-icon {
      flex-shrink: 0;
      display: inline-flex;
      width: 28px;
      height: 28px;
    }
    .alerts-strip-icon svg {
      width: 100%;
      height: 100%;
    }
    .alerts-strip-text {
      flex: 1;
      min-width: 0;
      display: grid;
      gap: 2px;
    }
    .alerts-strip-label {
      font-size: 0.88rem;
      font-weight: 600;
      line-height: 1.25;
    }
    .alerts-strip-sub {
      font-size: 0.78rem;
      font-weight: 500;
      opacity: 0.82;
      line-height: 1.2;
    }
    .alerts-strip-chevron {
      opacity: 0.7;
      font-size: 1.2rem;
      line-height: 1;
    }
    .alerts-modal-root {
      display: none;
    }
    .vk-modal:not([open]) {
      display: none;
    }
    .vk-modal[open] {
      display: block;
    }
    .vk-modal {
      position: fixed;
      inset: unset;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      margin: 0;
      padding: 0;
      border: none;
      outline: none;
      appearance: none;
      -webkit-appearance: none;
      -webkit-tap-highlight-color: transparent;
      -webkit-focus-ring-color: transparent;
      width: min(520px, calc(100vw - 32px));
      max-height: min(85vh, 720px);
      overflow: hidden;
      overscroll-behavior: contain;
      border-radius: 12px;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.28);
      box-sizing: border-box;
    }
    .vk-modal:focus,
    .vk-modal:focus-visible {
      outline: none;
    }
    .vk-modal::backdrop {
      background: rgba(0, 0, 0, 0.45);
    }
    .vk-modal.has-bg {
      color: #fff;
      --primary-text-color: #fff;
      --secondary-text-color: rgba(255, 255, 255, 0.85);
      background: transparent;
    }
    .vk-modal.has-bg .vk-bg {
      border-radius: 12px;
    }
    .vk-modal-inner {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      max-height: min(85vh, 720px);
    }
    .vk-modal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px 12px;
      flex-shrink: 0;
    }
    .vk-modal-title {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 650;
    }
    .vk-modal-close {
      appearance: none;
      border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
      background: color-mix(in srgb, currentColor 6%, transparent);
      color: inherit;
      border-radius: 8px;
      padding: 6px 12px;
      font: inherit;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
    }
    .vk-modal-close:hover,
    .vk-modal-close:focus-visible {
      background: color-mix(in srgb, currentColor 12%, transparent);
      outline: none;
    }
    .vk-modal-body {
      overflow: auto;
      overscroll-behavior: contain;
      padding: 0 16px 16px;
      flex: 1;
      min-height: 0;
      --detail-section-gap: 18px;
    }
    .detail-hero {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 8px 0 12px;
      text-align: center;
    }
    .detail-hero-icon {
      width: 72px;
      height: 72px;
      display: inline-flex;
    }
    .detail-hero-icon svg {
      width: 100%;
      height: 100%;
    }
    .detail-hero-label {
      font-size: 0.95rem;
      opacity: 0.88;
    }
    .detail-hero-value {
      font-size: 2.4rem;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.02em;
    }
    .detail-hero-value.is-text {
      font-size: 1.35rem;
      line-height: 1.25;
      letter-spacing: -0.01em;
      max-width: 28ch;
    }
    .detail-copy {
      margin: 0 0 8px;
      font-size: 0.95rem;
      line-height: 1.45;
      opacity: 0.92;
      text-align: center;
    }
    .detail-chart-scroll {
      margin: var(--detail-section-gap) -4px 14px;
    }
    .detail-chart-scroll .detail-chart-wrap {
      height: 150px;
      margin-bottom: 0;
    }
    .detail-chart-wrap {
      height: 160px;
      margin-bottom: 14px;
    }
    .detail-chart-wrap canvas {
      width: 100% !important;
      height: 100% !important;
    }
    .detail-no-chart {
      margin: 0 0 14px;
      font-size: 0.88rem;
      opacity: 0.75;
      text-align: center;
    }
    .detail-related {
      margin: 0;
      display: grid;
      gap: 8px;
    }
    .detail-related-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 0.9rem;
      padding: 8px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
    }
    .detail-related-row dt {
      margin: 0;
      opacity: 0.8;
      font-weight: 500;
    }
    .detail-related-row dd {
      margin: 0;
      font-weight: 650;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      text-align: right;
    }
    .detail-related-sub {
      font-size: 0.8em;
      font-weight: 500;
      opacity: 0.7;
    }
    .pollen-level--low {
      color: #eab308;
      opacity: 1;
    }
    .pollen-level--medium {
      color: #f97316;
      opacity: 1;
    }
    .pollen-level--high {
      color: #ef4444;
      opacity: 1;
    }
    .pollen-legend {
      margin-top: 12px;
    }
    .pollen-legend-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 550;
      padding: 4px 0;
      cursor: pointer;
      opacity: 0.85;
    }
    .pollen-legend-toggle:hover,
    .pollen-legend-toggle:focus-visible {
      opacity: 1;
      outline: none;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .pollen-legend-info {
      font-size: 1rem;
      line-height: 1;
    }
    .pollen-legend-panel {
      margin-top: 8px;
      display: grid;
      gap: 6px;
      font-size: 0.8rem;
    }
    .pollen-legend-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .pollen-legend-swatch {
      width: 12px;
      height: 12px;
      border-radius: 3px;
      flex-shrink: 0;
    }
    .pollen-legend-none {
      opacity: 0.75;
    }
    .beaufort-legend {
      margin-top: 12px;
    }
    .beaufort-legend-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 550;
      padding: 4px 0;
      cursor: pointer;
      opacity: 0.85;
    }
    .beaufort-legend-toggle:hover,
    .beaufort-legend-toggle:focus-visible {
      opacity: 1;
      outline: none;
    }
    .beaufort-legend-toggle:hover .beaufort-legend-label,
    .beaufort-legend-toggle:focus-visible .beaufort-legend-label {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .beaufort-legend-info {
      font-size: 1rem;
      line-height: 1;
    }
    .beaufort-legend-panel {
      margin-top: 8px;
      display: grid;
      gap: 0;
      font-size: 0.8rem;
    }
    .beaufort-legend-head,
    .beaufort-legend-row {
      display: grid;
      grid-template-columns: 14px 2rem minmax(0, 1fr) auto;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
    }
    .beaufort-legend-head {
      font-weight: 600;
      opacity: 0.75;
      border-top: none;
      padding-top: 0;
    }
    .beaufort-legend-swatch {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .beaufort-legend-bft {
      font-weight: 650;
      font-variant-numeric: tabular-nums;
    }
    .beaufort-legend-desc {
      min-width: 0;
      opacity: 0.9;
    }
    .beaufort-legend-range {
      font-variant-numeric: tabular-nums;
      opacity: 0.8;
      white-space: nowrap;
      text-align: right;
    }
    .uv-legend {
      margin-top: 12px;
    }
    .uv-legend-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 550;
      padding: 4px 0;
      cursor: pointer;
      opacity: 0.85;
    }
    .uv-legend-toggle:hover,
    .uv-legend-toggle:focus-visible {
      opacity: 1;
      outline: none;
    }
    .uv-legend-toggle:hover .uv-legend-label,
    .uv-legend-toggle:focus-visible .uv-legend-label {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .uv-legend-info {
      font-size: 1rem;
      line-height: 1;
    }
    .uv-legend-panel {
      margin-top: 8px;
      display: grid;
      gap: 0;
      font-size: 0.8rem;
    }
    .uv-legend-head,
    .uv-legend-row {
      display: grid;
      grid-template-columns: 14px 3.5rem minmax(0, 1fr);
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
    }
    .uv-legend-head {
      font-weight: 600;
      opacity: 0.75;
      border-top: none;
      padding-top: 0;
    }
    .uv-legend-swatch {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .uv-legend-range {
      font-variant-numeric: tabular-nums;
      font-weight: 650;
    }
    .uv-legend-cat {
      min-width: 0;
      opacity: 0.9;
    }
    .humidity-legend {
      margin-top: 12px;
    }
    .humidity-legend-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 550;
      padding: 4px 0;
      cursor: pointer;
      opacity: 0.85;
    }
    .humidity-legend-toggle:hover,
    .humidity-legend-toggle:focus-visible {
      opacity: 1;
      outline: none;
    }
    .humidity-legend-toggle:hover .humidity-legend-label,
    .humidity-legend-toggle:focus-visible .humidity-legend-label {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .humidity-legend-info {
      font-size: 1rem;
      line-height: 1;
    }
    .humidity-legend-panel {
      margin-top: 8px;
      display: grid;
      gap: 0;
      font-size: 0.8rem;
    }
    .humidity-legend-head,
    .humidity-legend-row {
      display: grid;
      grid-template-columns: 14px 3.5rem minmax(0, 1fr);
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
    }
    .humidity-legend-head {
      font-weight: 600;
      opacity: 0.75;
      border-top: none;
      padding-top: 0;
    }
    .humidity-legend-swatch {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .humidity-legend-range {
      font-variant-numeric: tabular-nums;
      font-weight: 650;
    }
    .humidity-legend-cat {
      min-width: 0;
      opacity: 0.9;
    }
    .detail-pressure-bar-wrap {
      margin-top: var(--detail-section-gap);
      margin-bottom: 14px;
    }
    .detail-pressure-bar-track {
      position: relative;
      height: 8px;
      border-radius: 999px;
    }
    .detail-pressure-bar-dot {
      position: absolute;
      top: 50%;
      width: 14px;
      height: 14px;
      margin-left: -7px;
      transform: translateY(-50%);
      border-radius: 50%;
      background: #fff;
      box-shadow:
        0 0 0 2px rgba(255, 255, 255, 0.35),
        0 1px 4px rgba(0, 0, 0, 0.25);
    }
    .pressure-legend {
      margin-top: 12px;
    }
    .pressure-legend-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.85rem;
      font-weight: 550;
      padding: 4px 0;
      cursor: pointer;
      opacity: 0.85;
    }
    .pressure-legend-toggle:hover,
    .pressure-legend-toggle:focus-visible {
      opacity: 1;
      outline: none;
    }
    .pressure-legend-toggle:hover .pressure-legend-label,
    .pressure-legend-toggle:focus-visible .pressure-legend-label {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .pressure-legend-info {
      font-size: 1rem;
      line-height: 1;
    }
    .pressure-legend-panel {
      margin-top: 8px;
      display: grid;
      gap: 0;
      font-size: 0.8rem;
    }
    .pressure-legend-head,
    .pressure-legend-row {
      display: grid;
      grid-template-columns: 14px 7.5rem minmax(0, 1fr);
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
    }
    .pressure-legend-head {
      font-weight: 600;
      opacity: 0.75;
      border-top: none;
      padding-top: 0;
    }
    .pressure-legend-swatch {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .pressure-legend-range {
      font-variant-numeric: tabular-nums;
      font-weight: 650;
    }
    .pressure-legend-cat {
      min-width: 0;
      opacity: 0.9;
    }
    .detail-sun-arc {
      margin-bottom: 8px;
    }
    .detail-sun-chart {
      position: relative;
      margin-top: var(--detail-section-gap);
      margin-bottom: 8px;
      overflow: visible;
    }
    .detail-sun-arc-svg {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
    }
    .detail-sun-horizon {
      stroke: color-mix(in srgb, #e57373 55%, currentColor);
      stroke-width: 1.5;
      opacity: 0.85;
    }
    .detail-sun-day-path {
      fill: none;
      stroke: color-mix(in srgb, currentColor 55%, transparent);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .detail-sun-night-path {
      fill: none;
      stroke: color-mix(in srgb, currentColor 35%, transparent);
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 5 6;
    }
    .detail-sun-now {
      position: absolute;
      width: 28px;
      height: 28px;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 2;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        rgba(255, 241, 118, 0.95) 0%,
        rgba(255, 213, 79, 0.75) 45%,
        rgba(255, 193, 7, 0.15) 70%,
        transparent 100%
      );
      box-shadow: 0 0 14px 4px rgba(255, 213, 79, 0.65);
    }
    .detail-sun-hours {
      position: relative;
      height: 1.1em;
      margin: -4px 0 4px;
      font-size: 0.75rem;
      opacity: 0.65;
      pointer-events: none;
    }
    .detail-sun-hour {
      position: absolute;
      transform: translateX(-50%);
      white-space: nowrap;
      line-height: 1.1;
    }
    .detail-sun-hour.is-start {
      transform: translateX(0);
    }
    .detail-sun-details {
      margin: 12px 0 0;
      display: grid;
      gap: 0;
    }
    .detail-sun-detail-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      font-size: 0.92rem;
    }
    .detail-sun-detail-row dt {
      margin: 0;
      opacity: 0.85;
      font-weight: 500;
    }
    .detail-sun-detail-row dd {
      margin: 0;
      font-weight: 650;
    }
    .detail-sun-detail-row.is-summary dd {
      font-weight: 700;
    }
    .detail-lunation-arc {
      margin-bottom: 8px;
    }
    .detail-lunation-chart {
      position: relative;
      margin-top: var(--detail-section-gap);
      margin-bottom: 8px;
      overflow: visible;
    }
    .detail-lunation-arc-svg {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
    }
    .detail-lunation-baseline {
      stroke: color-mix(in srgb, currentColor 22%, transparent);
      stroke-width: 1.25;
      opacity: 0.8;
    }
    .detail-lunation-path {
      fill: none;
      stroke: color-mix(in srgb, currentColor 50%, transparent);
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .detail-lunation-now {
      position: absolute;
      width: 26px;
      height: 26px;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 2;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        rgba(236, 239, 244, 0.95) 0%,
        rgba(176, 190, 210, 0.7) 45%,
        rgba(120, 144, 168, 0.18) 70%,
        transparent 100%
      );
      box-shadow: 0 0 12px 3px rgba(176, 190, 210, 0.55);
    }
    .detail-lunation-marks {
      position: relative;
      height: 1.1em;
      margin: -4px 0 4px;
      font-size: 0.75rem;
      opacity: 0.65;
      pointer-events: none;
    }
    .detail-lunation-mark {
      position: absolute;
      transform: translateX(-50%);
      white-space: nowrap;
      line-height: 1.1;
    }
    .detail-lunation-mark.is-start {
      transform: translateX(0);
    }
    .detail-lunation-mark.is-end {
      transform: translateX(-100%);
    }
    .detail-lunation-details {
      margin: 12px 0 0;
      display: grid;
      gap: 0;
    }
    .detail-lunation-detail-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
      font-size: 0.92rem;
    }
    .detail-lunation-detail-row dt {
      margin: 0;
      opacity: 0.85;
      font-weight: 500;
    }
    .detail-lunation-detail-row dd {
      margin: 0;
      font-weight: 650;
    }
    .detail-lunation-detail-row.is-summary dd {
      font-weight: 700;
    }
    .detail-uv-hero {
      margin-bottom: 14px;
    }
    .detail-uv-category {
      font-size: 1.35rem;
      font-weight: 700;
      line-height: 1.2;
    }
    .detail-uv-category-low {
      color: #22c55e;
    }
    .detail-uv-category-moderate {
      color: #eab308;
    }
    .detail-uv-category-high {
      color: #f97316;
    }
    .detail-uv-category-very_high {
      color: #ef4444;
    }
    .detail-uv-category-extreme {
      color: #a855f7;
    }
    .detail-uv-bar-wrap {
      margin-top: var(--detail-section-gap);
      margin-bottom: 14px;
    }
    .detail-uv-bar-track {
      position: relative;
      height: 8px;
      border-radius: 999px;
      background: linear-gradient(
        to right,
        #22c55e 0%,
        #22c55e 22%,
        #eab308 27%,
        #f97316 45%,
        #ef4444 64%,
        #a855f7 88%,
        #a855f7 100%
      );
    }
    .detail-uv-bar-dot {
      position: absolute;
      top: 50%;
      width: 14px;
      height: 14px;
      margin-left: -7px;
      transform: translateY(-50%);
      border-radius: 50%;
      background: #fff;
      box-shadow:
        0 0 0 2px rgba(255, 255, 255, 0.35),
        0 1px 4px rgba(0, 0, 0, 0.25);
    }
    .detail-uv-advice {
      margin-top: -4px;
    }
    .alerts-accordion {
      list-style: none;
      margin: var(--detail-section-gap) 0 0;
      padding: 0;
      display: grid;
      gap: 8px;
    }
    .alerts-acc-item {
      border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
      border-left: 3px solid var(--vk-alert-accent, #94a3b8);
      border-radius: 10px;
      overflow: hidden;
      background: transparent;
      transition: border-color 0.15s ease;
    }
    .alerts-acc-item:hover,
    .alerts-acc-item:has(.alerts-acc-header:focus-visible) {
      border-top-color: color-mix(in srgb, currentColor 22%, transparent);
      border-right-color: color-mix(in srgb, currentColor 22%, transparent);
      border-bottom-color: color-mix(in srgb, currentColor 22%, transparent);
      border-left-color: var(--vk-alert-accent, #94a3b8);
    }
    .alerts-acc-item.sev-green {
      --vk-alert-accent: #22c55e;
    }
    .alerts-acc-item.sev-yellow {
      --vk-alert-accent: #eab308;
    }
    .alerts-acc-item.sev-orange {
      --vk-alert-accent: #f97316;
    }
    .alerts-acc-item.sev-red {
      --vk-alert-accent: #ef4444;
    }
    .alerts-acc-item.sev-unknown {
      --vk-alert-accent: #94a3b8;
    }
    .alerts-acc-header {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      width: 100%;
      padding: 10px 12px;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .alerts-acc-header:focus-visible {
      outline: none;
    }
    .alerts-acc-item.is-expanded .alerts-acc-header {
      padding-bottom: 8px;
    }
    .alerts-acc-icon {
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .alerts-acc-icon svg {
      width: 100%;
      height: 100%;
    }
    .alerts-acc-main {
      display: grid;
      gap: 4px;
      min-width: 0;
      flex: 1;
    }
    .alerts-acc-title {
      font-weight: 650;
      font-size: 0.95rem;
      line-height: 1.25;
    }
    .alerts-acc-sub {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.82rem;
      opacity: 0.78;
      line-height: 1.3;
    }
    .alerts-acc-pin {
      display: inline-flex;
      flex-shrink: 0;
      opacity: 0.85;
    }
    .alerts-acc-pin svg {
      display: block;
    }
    .alerts-acc-time {
      font-size: 0.8rem;
      opacity: 0.72;
    }
    .alerts-acc-chevron {
      opacity: 0.65;
      font-size: 1.1rem;
      line-height: 1;
      margin-top: 4px;
    }
    .alerts-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .alerts-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      text-transform: capitalize;
      background: color-mix(
        in srgb,
        var(--vk-alert-accent, #94a3b8) 38%,
        transparent
      );
      color: inherit;
      border: 1px solid
        color-mix(in srgb, var(--vk-alert-accent, #94a3b8) 70%, transparent);
    }
    .alerts-badge.sev-green {
      --vk-alert-accent: #22c55e;
    }
    .alerts-badge.sev-yellow {
      --vk-alert-accent: #eab308;
    }
    .alerts-badge.sev-orange {
      --vk-alert-accent: #f97316;
    }
    .alerts-badge.sev-red {
      --vk-alert-accent: #ef4444;
    }
    .alerts-badge.sev-unknown {
      --vk-alert-accent: #94a3b8;
    }
    .alerts-badge-phase {
      --vk-alert-accent: color-mix(in srgb, currentColor 55%, transparent);
      font-weight: 600;
      text-transform: none;
    }
    .vk-modal.has-bg .alerts-badge {
      background: color-mix(
        in srgb,
        var(--vk-alert-accent, #94a3b8) 42%,
        rgba(0, 0, 0, 0.4)
      );
      border-color: color-mix(
        in srgb,
        var(--vk-alert-accent, #94a3b8) 80%,
        #fff
      );
    }
    .alerts-acc-body {
      display: grid;
      gap: 10px;
      padding: 0 12px 12px 54px;
    }
    .alerts-times {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin: 0;
      font-size: 0.85rem;
    }
    .alerts-times dt {
      opacity: 0.65;
      font-size: 0.75rem;
      margin: 0;
    }
    .alerts-times dd {
      margin: 2px 0 0;
      font-weight: 600;
    }
    .alerts-body,
    .alerts-instruction {
      margin: 0;
      font-size: 0.9rem;
      line-height: 1.45;
    }
    .alerts-body {
      white-space: normal;
    }
    .alerts-instruction {
      opacity: 0.92;
    }
    .condition {
      opacity: 0.8;
      font-size: 0.95rem;
      margin-top: 2px;
      line-height: 1.35;
    }
    .temp-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 10px;
      margin-top: 4px;
    }
    .temp {
      font-size: 2.4rem;
      font-weight: 650;
      line-height: 1.1;
    }
    .feels-like {
      opacity: 0.8;
      font-size: 0.95rem;
    }
    .main-icon {
      width: 96px;
      height: 96px;
      flex-shrink: 0;
    }
    .main-icon svg {
      width: 100%;
      height: 100%;
    }
    .details {
      margin-top: 14px;
      font-size: 0.9rem;
      opacity: 0.95;
    }
    /* Full chip list: equal columns (smart chips off). */
    .details-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 12px;
      row-gap: 10px;
      align-items: start;
    }
    @container current (min-width: 380px) {
      .details-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
    /* Smart chips: pack left so More stays on the chip row. */
    .details-smart {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      column-gap: 16px;
      row-gap: 10px;
    }
    .details-smart > .tip,
    .details-smart > .detail-more {
      flex: 0 1 auto;
      min-width: 0;
      max-width: 100%;
      align-items: center;
    }
    .detail {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      padding: 0;
      cursor: pointer;
      text-align: left;
    }
    .detail:hover,
    .detail:focus-visible {
      opacity: 1;
      outline: none;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .detail-icon {
      width: 26px;
      height: 26px;
      display: inline-flex;
      flex-shrink: 0;
    }
    .details-grid .detail-icon {
      align-self: flex-start;
    }
    .details-smart .detail-icon {
      align-self: center;
    }
    .detail-icon svg {
      width: 100%;
      height: 100%;
    }
    .detail-text {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
      line-height: 1.25;
    }
    .detail-main {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-sub {
      font-size: 0.8em;
      opacity: 0.75;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .detail-more {
      position: relative;
      display: inline-flex;
      align-items: center;
      min-width: 0;
    }
    .detail-more-trigger {
      cursor: pointer;
      gap: 4px;
      min-height: 26px;
    }
    .detail-more-trigger:hover,
    .detail-more-trigger:focus-visible {
      text-decoration: none;
    }
    .detail-more-label {
      opacity: 0.9;
      line-height: 1.25;
    }
    .detail-more-trigger:hover .detail-more-label,
    .detail-more-trigger:focus-visible .detail-more-label {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    /* Fixed box + single glyph: collapsed/expanded share one footprint (SC-003);
       only the rotation in the aria-expanded rule differs. */
    .detail-more-chevron {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1em;
      height: 1em;
      opacity: 0.75;
      font-size: 0.7em;
      line-height: 1;
    }
    .detail-more-chevron::before {
      content: "▾";
    }
    .detail-more-trigger[aria-expanded="true"] .detail-more-chevron {
      transform: rotate(180deg);
    }
    /* Top-layer popover — escapes ha-card overflow:hidden.
       Do not set display when closed: author display overrides the UA
       closed state and leaves the menu always visible. */
    .detail-more-menu {
      margin: 0;
      position: fixed;
      inset: unset;
      width: max-content;
      max-width: min(280px, calc(100vw - 16px));
      max-height: min(70vh, 320px);
      overflow-x: hidden;
      overflow-y: auto;
      padding: 6px;
      border: none;
      border-radius: 10px;
      background: rgba(20, 20, 20, 0.94);
      color: #fff;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
      opacity: 0;
      transform: translateY(-4px);
      transition:
        opacity 0.14s ease-out,
        transform 0.14s ease-out,
        overlay 0.14s allow-discrete,
        display 0.14s allow-discrete;
    }
    .detail-more-menu:popover-open {
      display: flex;
      flex-direction: column;
      gap: 2px;
      opacity: 1;
      transform: translateY(0);
    }
    @starting-style {
      .detail-more-menu:popover-open {
        opacity: 0;
        transform: translateY(-4px);
      }
    }
    @starting-style {
      .detail-more-menu[data-placement="above"]:popover-open {
        opacity: 0;
        transform: translateY(4px);
      }
    }
    .detail-more-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      appearance: none;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      padding: 6px 8px;
      border-radius: 8px;
      cursor: pointer;
      text-align: left;
    }
    .detail-more-item:hover,
    .detail-more-item:focus-visible {
      background: rgba(255, 255, 255, 0.12);
      outline: none;
    }
    .detail-more-item .detail-icon {
      width: 22px;
      height: 22px;
    }
    .detail-more-item-text {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
      line-height: 1.25;
    }
    .detail-more-item-label {
      font-size: 0.78rem;
      opacity: 0.75;
    }
    .detail-more-item-value {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tip {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .tip::after {
      content: attr(data-tip);
      position: absolute;
      left: 50%;
      bottom: calc(100% + 6px);
      transform: translateX(-50%) translateY(2px);
      background: rgba(20, 20, 20, 0.92);
      color: #fff;
      font-size: 0.72rem;
      line-height: 1.25;
      padding: 4px 8px;
      border-radius: 6px;
      white-space: nowrap;
      max-width: 220px;
      white-space: normal;
      width: max-content;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.12s ease, transform 0.12s ease;
      z-index: 5;
      text-align: center;
    }
    .tip:hover::after,
    .tip:focus-within::after {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .forecast {
      margin-top: 0;
    }
    .forecast-scroll {
      --forecast-col-width: 54px;
      overflow-x: auto;
      overflow-y: hidden;
      overscroll-behavior-x: contain;
      -webkit-overflow-scrolling: touch;
      margin-left: -4px;
      margin-right: -4px;
      padding-left: 4px;
      padding-right: 4px;
    }
    .forecast-scroll-inner {
      min-width: 100%;
    }
    .forecast-scroll .forecast-scroll-inner {
      width: max(100%, calc(var(--cols, 12) * var(--forecast-col-width)));
    }
    .forecast-scroll .chart-wrap {
      width: max(100%, calc(var(--cols, 12) * var(--forecast-col-width)));
      height: 150px;
      overflow: hidden;
    }
    .forecast-scroll .forecast-row-slot {
      margin-left: 0;
      width: max(100%, calc(var(--cols, 12) * var(--forecast-col-width)));
    }
    .forecast-scroll .forecast-icon {
      width: 32px;
      height: 32px;
    }
    .forecast-scroll .wind-icon {
      width: 20px;
      height: 20px;
    }
    .forecast-scroll .wind-meta {
      font-size: 0.65rem;
    }
    .chart-wrap {
      height: 180px;
      width: 100%;
    }
    .forecast-row-slot {
      box-sizing: border-box;
    }
    .forecast-row {
      display: grid;
      grid-template-columns: repeat(var(--cols, 5), minmax(0, 1fr));
      gap: 0;
      margin-top: 2px;
      width: 100%;
    }
    .forecast-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      min-width: 0;
    }
    .forecast-icon {
      width: 40px;
      height: 40px;
    }
    .forecast-icon svg,
    .wind-icon svg {
      width: 100%;
      height: 100%;
    }
    .forecast-wind {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .forecast-wind .wind-pair {
      display: inline-flex;
      align-items: center;
      gap: 3px;
    }
    .wind-icon {
      width: 24px;
      height: 24px;
    }
    .wind-meta {
      font-size: 0.7rem;
      opacity: 0.85;
      text-align: center;
      line-height: 1.2;
    }
  `,
];
