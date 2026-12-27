/**
 * dsh-model-prompt-injector — Client half (web bundle).
 *
 * Rendered by the DSH web shell via `window.__ModuleLoader__.load`. Adds a
 * "模型提示词" page to the Settings panel (`settings.section`, right after
 * 模型): every locally configured provider card lists its models, each row
 * edits that route's appended system-prompt rule, and a provider-wide
 * `provider/*` row covers the whole provider.
 *
 * Host communication goes through the `modelPromptInjector` Remote namespace
 * (`ctx.remote.modelPromptInjector.*`), published by the Host half in
 * `index.js` and mounted below via `ctx.remote.$mount`.
 *
 * Style notes: no `?.` / `??` (conservative bundle syntax, same as
 * dsh-agent-approval / dsh-token-stats); buttons are the official Button atom
 * (`@deepseek-ai/dsh-client-ui-primitives`, backed by the
 * `--dsw-alias-button-*` token family) so light/dark themes are automatic.
 */
window.__ModuleLoader__.load({
  id: "@duke-dsh-plugins/dsh-model-prompt-injector",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require("react");
    const ui = require("@deepseek-ai/dsh-client-ui-primitives");
    const h = React.createElement;

    // ---- CSS (package-owned, DSH design tokens) ------------------------------
    const CSS = `
.mpi-page{display:flex;flex-direction:column;gap:16px;color:var(--dsw-alias-label-primary);font-size:13px;max-width:860px}
.mpi-intro{margin:0;color:var(--dsw-alias-label-secondary);line-height:1.7}
.mpi-provider{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px 14px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:6px}
.mpi-provider-head{display:flex;align-items:baseline;gap:8px;padding-bottom:4px}
.mpi-provider-name{font-weight:600;font-size:14px}
.mpi-id{color:var(--dsw-alias-label-secondary);font-family:monospace;font-size:12px}
.mpi-state{margin-left:auto;font-size:11px}
.mpi-state-on{color:var(--dsw-alias-state-success-primary)}
.mpi-state-off{color:var(--dsw-alias-label-secondary)}
.mpi-empty{margin:4px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px}
.mpi-error{margin:4px 0 0;color:var(--dsw-alias-state-error-primary);font-size:12px}
.mpi-warn{margin:4px 0 0;color:var(--dsw-alias-state-warn-primary);font-size:12px}
.mpi-headrow{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mpi-row{border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px;padding-bottom:2px}
.mpi-row-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mpi-row-title{display:flex;align-items:baseline;gap:8px;min-width:0;flex-wrap:wrap}
.mpi-badge{font-size:11px;padding:1px 8px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2)}
.mpi-preview{margin:6px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary);white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mpi-editor{margin-top:8px;display:flex;flex-direction:column;gap:8px}
.mpi-textarea{font:inherit;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:8px 10px;resize:vertical;min-height:96px}
.mpi-textarea:focus{outline:none;border-color:var(--dsw-alias-border-l3)}
.mpi-actions{display:flex;gap:8px;align-items:center}

/* Settings nav icon — LEGACY fallback for DSH <= 0.2.1 only.
   On those hosts settings.section carries no icon field and the settings shell
   paints one generic gear for every external section, so the legacy marker
   (registerLegacySettingsNavIcon) claims our own nav row: hide the shell's
   gear and draw the message-square-plus Lucide glyph as a currentColor mask.
   Since DSH 0.2.2-rc.1 the shell owns the icon container (span.navIcon) and
   renders the icon registered into the settings.section.icon slot, so the
   marker is dropped as soon as that slot exists and these rules never apply
   there — one glyph, never two. The :not(:has(span>svg)) guard keeps the
   legacy glyph from doubling up with a wrapped icon if the native path is
   unavailable on a newer host. */
[data-dsh-model-prompt-injector-settings-nav]>svg:first-child{display:none}
[data-dsh-model-prompt-injector-settings-nav]:not(:has(span>svg))::before{content:'';flex:none;width:16px;height:16px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/%3E%3Cpath d='M12 7v6'/%3E%3Cpath d='M9 10h6'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/%3E%3Cpath d='M12 7v6'/%3E%3Cpath d='M9 10h6'/%3E%3C/svg%3E") center/contain no-repeat}
`;

    // ---- Settings nav icon ----------------------------------------------------
    // DSH 0.2.2-rc.1 added the `settings.section.icon` slot: a plugin registers
    // one icon component under the SAME id as its `settings.section` entry and
    // the settings shell renders it inside its own icon wrapper (span.navIcon);
    // ids without a registration keep the shell's default gear. Older hosts do
    // not declare that slot at all, so `ctx.slots.inject` there never fires and
    // the legacy CSS fallback keeps drawing our glyph instead.
    const SETTINGS_LABEL = "模型提示词";
    const SETTINGS_SECTION_ID = "model-prompt-injector";
    const SETTINGS_ICON_SLOT = "settings.section.icon";
    const SETTINGS_NAV_MARKER = "data-dsh-model-prompt-injector-settings-nav";
    /** Native-mode state: `native` flips once the host declared the icon slot. */
    const navIcon = { native: false, syncLegacy: null };

    /**
     * Our nav glyph — the Lucide "message-square-plus" mark the legacy CSS mask
     * used to paint, now a real SVG element. The shell owns the icon container
     * and the theme owns the color (currentColor), so the row follows the same
     * hover/active colors as every other settings entry.
     */
    function NavIcon(props) {
      const size = props && props.size ? props.size : 16;
      return h(
        "svg",
        {
          xmlns: "http://www.w3.org/2000/svg",
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          "aria-hidden": "true",
          focusable: "false",
          style: { display: "block", flex: "none" },
        },
        h("path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }),
        h("path", { d: "M12 7v6" }),
        h("path", { d: "M9 10h6" }),
      );
    }

    /**
     * Legacy fallback (DSH <= 0.2.1): mark our own settings nav row so the CSS
     * above replaces the shell's gear. The marker is dropped as soon as the
     * native `settings.section.icon` slot shows up, so the two paths can never
     * paint the same row.
     */
    function registerLegacySettingsNavIcon(label) {
      let disposed = false;
      const sync = function () {
        if (disposed) return;
        const currentLabel = String(label).trim();
        const buttons = document.querySelectorAll('[role="dialog"] nav button');
        for (let i = 0; i < buttons.length; i++) {
          const button = buttons[i];
          const text = button.textContent ? button.textContent.trim() : "";
          if (!navIcon.native && currentLabel.length > 0 && text === currentLabel) {
            button.setAttribute(SETTINGS_NAV_MARKER, "");
          } else {
            button.removeAttribute(SETTINGS_NAV_MARKER);
          }
        }
      };
      navIcon.syncLegacy = sync;
      sync();
      const observer = new MutationObserver(sync);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      return function () {
        disposed = true;
        observer.disconnect();
        navIcon.syncLegacy = null;
        const marked = document.querySelectorAll("[" + SETTINGS_NAV_MARKER + "]");
        for (let i = 0; i < marked.length; i++) marked[i].removeAttribute(SETTINGS_NAV_MARKER);
      };
    }

    // ---- Client Remote contribution -------------------------------------------
    // The browser-side `remote.modelPromptInjector` service only exists after
    // this module mounts its namespace via ctx.remote.$mount(): dsh-api-remotes'
    // client assembly mounts only the official namespaces, so a plugin must
    // mount its own. Mirrors the invocations in typert.host.js. zod is not
    // requirable in the browser module loader, so codecs use passthrough
    // schemas — the runtime contract only requires typeSymbol + schema.parse().
    // The wire contract spans two host generations: the client Remote registry
    // validates `codec.schema.parse` on DSH ≤ 0.1.5-rc.3 but a `codec.create()`
    // factory on 0.1.7-rc.1+ ("strict codec has no create() factory" kills the
    // mount), so every codec carries BOTH fields over the same passthrough
    // schema (same pattern as dsh-agent-approval 1.7.0).
    const passthrough = () => ({ parse: (v) => v });
    const strictCodec = (typeSymbol) => {
      const schema = passthrough();
      return { mode: "strict", typeSymbol, schema, create: () => schema };
    };
    const param = (typeSymbol) => [
      {
        name: "request",
        wire: "request",
        source: "json",
        codec: strictCodec(typeSymbol),
      },
    ];
    const result = (typeSymbol) => strictCodec(typeSymbol);
    const CLIENT_REMOTE = {
      package: "dsh-model-prompt-injector",
      descriptors: [
        {
          id: "dsh-model-prompt-injector#modelPromptInjector/getState",
          service: "modelPromptInjector",
          namespace: "modelPromptInjector",
          method: "getState",
          invocation: { kind: "direct" },
          parameters: [],
          result: result("dsh-model-prompt-injector#ModelPromptInjectorStateResult"),
        },
        {
          id: "dsh-model-prompt-injector#modelPromptInjector/setRule",
          service: "modelPromptInjector",
          namespace: "modelPromptInjector",
          method: "setRule",
          invocation: { kind: "direct" },
          parameters: param("dsh-model-prompt-injector#ModelPromptInjectorSetRuleRequest"),
          result: result("dsh-model-prompt-injector#ModelPromptInjectorSetRuleResult"),
        },
      ],
    };

    async function apply(ctx) {
      // Mount the modelPromptInjector namespace before anything touches it;
      // the mount's lifetime is bound to this plugin's context by $mount.
      await ctx.remote.$mount(CLIENT_REMOTE);

      const styleTag = document.createElement("style");
      styleTag.textContent = CSS;
      document.head.appendChild(styleTag);
      ctx.effect(() => () => styleTag.remove());

      // Mark our settings-nav row so the CSS above replaces the shell's
      // fallback gear — but only on hosts without the icon slot (DSH <= 0.2.1).
      ctx.effect(() => registerLegacySettingsNavIcon(SETTINGS_LABEL));

      // Native nav icon (DSH >= 0.2.2-rc.1): the shell renders this component
      // inside its own navIcon wrapper for our section id and skips its default
      // gear entirely. Hosts that predate the slot never declare it, so this
      // callback never runs there and the legacy CSS path stays in charge.
      ctx.slots.inject(SETTINGS_ICON_SLOT, () => {
        navIcon.native = true;
        if (navIcon.syncLegacy) navIcon.syncLegacy();
        return ctx.slots.register(
          {
            name: SETTINGS_ICON_SLOT,
            id: SETTINGS_SECTION_ID,
            order: 12,
            label: () => SETTINGS_LABEL,
          },
          NavIcon,
        );
      });

      // ctx.get() reads the service without the property-accessor inject guard.
      // DSH 0.4 registers namespace services as `remote:<ns>`, 0.3 as `remote.<ns>`.
      const remote = ctx.get("remote:modelPromptInjector") || ctx.get("remote.modelPromptInjector");

      // ---- helpers ------------------------------------------------------------

      /**
       * The Remote gateway returns `res.value` = the Host method's full
       * `{ ok, value }` envelope; unwrap it (tolerate both shapes) and surface
       * either error layer.
       */
      function pick(res) {
        if (res && res.ok === false) {
          const err = res.error || {};
          throw new Error(err.message || err.code || "request failed");
        }
        const v = res && res.value;
        if (v && typeof v === "object" && v.ok === false) {
          const err = v.error || {};
          throw new Error(err.message || err.code || "request failed");
        }
        if (v && typeof v === "object" && v.ok === true) return v.value;
        return v;
      }

      /** Map rule key -> rule for O(1) row lookups. */
      function rulesByKey(rules) {
        const map = {};
        for (let i = 0; i < rules.length; i++) {
          const rule = rules[i];
          if (rule && typeof rule.key === "string") map[rule.key] = rule;
        }
        return map;
      }

      // ---- rule editor (one row's textarea + actions) -------------------------

      function RuleEditor(props) {
        const [draft, setDraft] = React.useState(props.initial);
        const [busy, setBusy] = React.useState(false);
        const [error, setError] = React.useState("");
        const save = function (prompt) {
          setBusy(true);
          setError("");
          remote
            .setRule({ provider: props.provider, model: props.model, prompt })
            .then((res) => {
              setBusy(false);
              const value = pick(res) || {};
              props.onSaved(Array.isArray(value.rules) ? value.rules : []);
            })
            .catch((e) => {
              setBusy(false);
              setError(e && e.message ? e.message : String(e));
            });
        };
        return h(
          "div",
          { className: "mpi-editor" },
          h("textarea", {
            className: "mpi-textarea",
            value: draft,
            placeholder: "输入要追加到系统提示词末尾的内容…",
            onChange: (event) => setDraft(event.target.value),
          }),
          error ? h("p", { className: "mpi-error" }, error) : null,
          h(
            "div",
            { className: "mpi-actions" },
            h(ui.Button, { variant: "primary", size: "sm", disabled: busy, onClick: () => save(draft) }, "保存"),
            props.initial.length > 0
              ? h(ui.Button, { variant: "outline", size: "sm", disabled: busy, onClick: () => save("") }, "清除规则")
              : null,
            h(ui.Button, { variant: "ghost", size: "sm", disabled: busy, onClick: props.onCancel }, "取消"),
          ),
        );
      }

      // ---- one rule row (provider-wide or one model) --------------------------

      function RuleRow(props) {
        const rule = props.rule;
        const has = !!(rule && typeof rule.prompt === "string" && rule.prompt.length > 0);
        return h(
          "div",
          { className: "mpi-row" },
          h(
            "div",
            { className: "mpi-row-head" },
            h(
              "div",
              { className: "mpi-row-title" },
              h("span", null, props.title),
              h("span", { className: "mpi-id" }, props.subtitle),
              has ? h("span", { className: "mpi-badge" }, "已注入") : null,
            ),
            h(
              ui.Button,
              { variant: "ghost", size: "sm", onClick: () => props.onToggle(props.rowKey) },
              props.open ? "收起" : has ? "编辑" : "添加提示词",
            ),
          ),
          has && !props.open ? h("div", { className: "mpi-preview" }, rule.prompt) : null,
          props.open
            ? h(RuleEditor, {
                provider: props.provider,
                model: props.model,
                initial: has ? rule.prompt : "",
                onSaved: (rules) => {
                  props.onSaved(rules);
                  props.onToggle(props.rowKey);
                },
                onCancel: () => props.onToggle(props.rowKey),
              })
            : null,
        );
      }

      // ---- one provider card ---------------------------------------------------

      function ProviderCard(props) {
        const info = props.info;
        const rows = [];
        const wildKey = info.provider + "/*";
        rows.push(
          h(RuleRow, {
            key: wildKey,
            rowKey: wildKey,
            provider: info.provider,
            model: "*",
            title: "所有模型（服务商级）",
            subtitle: wildKey,
            rule: props.ruleMap[wildKey],
            open: props.openKey === wildKey,
            onToggle: props.onToggle,
            onSaved: props.onSaved,
          }),
        );
        const models = Array.isArray(info.models) ? info.models : [];
        for (let i = 0; i < models.length; i++) {
          const m = models[i];
          const key = info.provider + "/" + m.id;
          rows.push(
            h(RuleRow, {
              key,
              rowKey: key,
              provider: info.provider,
              model: m.id,
              title: m.name && m.name.length > 0 ? m.name : m.id,
              subtitle: m.id,
              rule: props.ruleMap[key],
              open: props.openKey === key,
              onToggle: props.onToggle,
              onSaved: props.onSaved,
            }),
          );
        }
        return h(
          "section",
          { className: "mpi-provider" },
          h(
            "header",
            { className: "mpi-provider-head" },
            h("span", { className: "mpi-provider-name" }, info.displayName && info.displayName.length > 0 ? info.displayName : info.provider),
            h("span", { className: "mpi-id" }, info.provider),
            h("span", { className: "mpi-state " + (info.active ? "mpi-state-on" : "mpi-state-off") }, info.active ? "运行中" : "未激活"),
          ),
          rows,
          models.length === 0
            ? h("p", { className: "mpi-empty" }, "该服务商的设置中未找到 models 列表，可使用上方的服务商级规则。")
            : null,
        );
      }

      // ---- settings page (settings.section) -----------------------------------

      function Section() {
        const [state, setState] = React.useState({
          loading: true,
          rules: [],
          providers: [],
          // The Host reports WHY the provider/model directory could not be read
          // (llm service missing, listProviders() threw, one provider's model
          // catalog failed). It is OPTIONAL on the wire — the key is absent on
          // the healthy path — so an empty string here means "no problem".
          directoryError: "",
          error: "",
        });
        const [openKey, setOpenKey] = React.useState("");

        const load = function () {
          remote
            .getState()
            .then((res) => {
              const value = pick(res) || {};
              setState({
                loading: false,
                rules: Array.isArray(value.rules) ? value.rules : [],
                providers: Array.isArray(value.providers) ? value.providers : [],
                directoryError:
                  typeof value.directoryError === "string" ? value.directoryError : "",
                error: "",
              });
            })
            .catch((e) => {
              setState({
                loading: false,
                rules: [],
                providers: [],
                directoryError: "",
                error: "读取配置失败：" + (e && e.message ? e.message : String(e)),
              });
            });
        };

        React.useEffect(load, []);

        const applyRules = function (rules) {
          // Keep the directory verdict: saving a rule must not silently drop
          // the reason the directory was incomplete.
          setState((current) => ({
            loading: false,
            rules,
            providers: current.providers,
            directoryError: current.directoryError,
            error: "",
          }));
        };
        const toggle = function (key) {
          setOpenKey((current) => (current === key ? "" : key));
        };

        let body;
        if (state.loading) {
          body = h("p", { className: "mpi-empty" }, "正在读取本地模型配置…");
        } else if (state.error) {
          body = h("p", { className: "mpi-error" }, state.error);
        } else if (state.providers.length === 0) {
          // A failed read is NOT "you configured no provider": show the Host's
          // reason instead of sending the user to configure a provider that
          // may well be there already.
          body = state.directoryError
            ? h("p", { className: "mpi-error" }, "无法读取服务商目录：" + state.directoryError)
            : h("p", { className: "mpi-empty" }, "未找到本地已配置的服务商，请先在「模型」设置中添加服务商与模型。");
        } else {
          const ruleMap = rulesByKey(state.rules);
          const cards = state.providers.map((info) =>
            h(ProviderCard, {
              key: info.provider,
              info,
              ruleMap,
              openKey,
              onToggle: toggle,
              onSaved: applyRules,
            }),
          );
          // Partial failure: the directory is usable, but one provider's model
          // catalog is missing — say so, and keep listing the others.
          body = state.directoryError
            ? [
                h(
                  "p",
                  { key: "mpi-directory-warning", className: "mpi-warn" },
                  "服务商目录部分读取失败（其余服务商照常显示）：" + state.directoryError,
                ),
              ].concat(cards)
            : cards;
        }

        return h(
          "div",
          { className: "mpi-page" },
          h(
            "p",
            { className: "mpi-intro" },
            "为本地已配置的模型追加系统提示词：每次向该模型发起请求时，规则内容会注入到系统提示词的末尾。服务商级规则对该服务商的所有模型生效，并与模型级规则按顺序叠加。规则持久化保存，DSH 重启后仍然有效。",
          ),
          h(
            "div",
            { className: "mpi-headrow" },
            h("span", { className: "mpi-empty" }, state.loading ? "" : state.rules.length + " 条规则"),
            h(ui.Button, { variant: "ghost", size: "sm", onClick: load }, "刷新"),
          ),
          body,
        );
      }

      ctx.slots.inject("settings.section", () =>
        ctx.slots.register(
          { name: "settings.section", id: SETTINGS_SECTION_ID, order: 12, label: () => SETTINGS_LABEL },
          () => h(Section),
        ),
      );
    }

    exports.apply = apply;
    exports.inject = ["slots", "remote"];
    return exports;
  },
});
