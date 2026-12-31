<template>
  <!-- The refresh tokens of one session, in the order they were handed out.
       Only ids, times and status: the tokens themselves never leave the API. -->
  <v-dialog v-model="open" max-width="600" scrollable :fullscreen="phone">
    <v-card rounded="lg" class="tk-dialog">
      <header class="tk-dialog__head">
        <div class="tk-dialog__head-text">
          <h2 class="tk-dialog__title">{{ $t("tokenChain") }}</h2>
          <p v-if="session" class="tk-dialog__sub">
            {{ name }} · <span class="tk-dialog__mono">{{ session.SESSION_ID }}</span>
          </p>
        </div>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>
      <v-card-text class="tk-dialog__body">
        <p v-if="reuse" class="tk-dialog__warn" role="note">
          <Icon name="material-symbols:warning-outline-rounded" size="1.15rem" />
          {{ $t("tokenReuseNote") }}
        </p>
        <p class="tk-dialog__hint">{{ $t("tokenChainHint") }}</p>
        <p v-if="loading" class="tk-dialog__muted">…</p>
        <p v-else-if="failed" class="tk-dialog__error">{{ failed }}</p>
        <p v-else-if="chain.length == 0" class="tk-dialog__muted">{{ $t("noTokens") }}</p>
        <ol v-else class="tk-list">
          <li v-for="(tk, i) in chain" :key="tk.TOKEN_ID" :class="['tk-row', 'tk-row--' + tk.TOKEN_STATUS]">
            <span class="tk-row__dot" aria-hidden="true" />
            <div class="tk-row__main">
              <div class="tk-row__top">
                <span class="tk-row__n">#{{ i + 1 }}</span>
                <span :class="['tk-tag', 'tk-tag--' + tk.TOKEN_STATUS]">{{ $t("tokenStatus." + tk.TOKEN_STATUS) }}</span>
                <span v-if="branches.has(tk.TOKEN_ID)" class="tk-tag tk-tag--R">{{ $t("tokenUsedTwice") }}</span>
              </div>
              <dl class="tk-row__facts">
                <dt>{{ $t("tokenIssued") }}</dt>
                <dd>{{ tk.CREATED_AT }}</dd>
                <template v-if="tk.USED_AT">
                  <dt>{{ $t("tokenUsed") }}</dt>
                  <dd>{{ tk.USED_AT }}</dd>
                </template>
                <dt>{{ $t("expires") }}</dt>
                <dd>{{ tk.EXPIRE_AT }}</dd>
              </dl>
            </div>
            <span class="tk-row__id">ID {{ tk.TOKEN_ID }}</span>
          </li>
        </ol>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const props = defineProps<{ projectId: string }>();

const { xs: phone } = useDisplay();
const sessionStore = useSessionStore();

const open = ref(false);
const session = ref<SessionModel | null>(null);
const name = ref("");
const tokens = ref<RefreshTokenModel[]>([]);
const loading = ref(false);
const failed = ref("");

const chain = computed(() => tokenChain(tokens.value));
const reuse = computed(() => isTokenReuse(session.value?.REVOKE_REASON));
// A token that more than one token was made from was used twice
const branches = computed(() => {
  const n = new Map<number, number>();
  for (const tk of tokens.value) if (tk.PARENT_TOKEN_ID != null) n.set(tk.PARENT_TOKEN_ID, (n.get(tk.PARENT_TOKEN_ID) ?? 0) + 1);
  return new Set([...n].filter(([, c]) => c > 1).map(([id]) => id));
});

const show = async (s: SessionModel, personName: string) => {
  session.value = s;
  name.value = personName;
  tokens.value = [];
  failed.value = "";
  open.value = true;
  loading.value = true;
  const result: ResponseModel = await sessionService.tokens({ project_id: props.projectId, session_id: s.SESSION_ID });
  if (session.value?.SESSION_ID != s.SESSION_ID) return; // another session was opened meanwhile
  loading.value = false;
  if (result.ERROR_CODE != "00") failed.value = result.ERROR_CODE + ": " + result.ERROR_DESC;
  else tokens.value = dataOf(result);
};
defineExpose({ show });
</script>

<style scoped>
.tk-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px 24px;
  border-bottom: 1px solid var(--color-line);
}
.tk-dialog__head-text {
  min-width: 0;
}
.tk-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.tk-dialog__sub {
  margin-top: 2px;
  color: var(--color-text-subtle);
  overflow-wrap: anywhere;
}
.tk-dialog__mono,
.tk-row__id {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.tk-dialog__body {
  padding: 16px 24px 24px !important;
}
.tk-dialog__hint,
.tk-dialog__muted {
  margin-bottom: 12px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.tk-dialog__error {
  color: rgb(var(--v-theme-error));
}
.tk-dialog__warn {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
  padding: 10px 12px;
  border: 1px solid rgb(var(--v-theme-error), 0.4);
  border-radius: 8px;
  background: rgb(var(--v-theme-error), 0.06);
  color: rgb(var(--v-theme-error));
}

.tk-list {
  list-style: none;
}
.tk-row {
  position: relative;
  display: flex;
  gap: 14px;
  padding: 0 0 16px 0;
}
/* The line that joins one token to the next */
.tk-row:not(:last-child)::before {
  content: "";
  position: absolute;
  top: 14px;
  bottom: -2px;
  left: 5px;
  width: 2px;
  background: var(--color-line);
}
.tk-row__dot {
  flex: 0 0 12px;
  height: 12px;
  margin-top: 4px;
  border: 2px solid var(--color-line-strong);
  border-radius: 50%;
  background: var(--color-surface);
}
.tk-row--A .tk-row__dot {
  border-color: var(--color-primary);
  background: var(--color-primary);
}
.tk-row--R .tk-row__dot {
  border-color: rgb(var(--v-theme-error));
}
.tk-row__main {
  flex: 1;
  min-width: 0;
}
.tk-row__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
}
.tk-row__n {
  font-weight: 600;
  color: var(--color-text-strong);
  font-variant-numeric: tabular-nums;
}
.tk-row__facts {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 2px 12px;
  margin-top: 6px;
  font-size: var(--font-size-small);
}
.tk-row__facts dt {
  color: var(--color-text-subtle);
}
.tk-row__facts dd {
  color: var(--color-text-strong);
  font-variant-numeric: tabular-nums;
}
.tk-row__id {
  color: var(--color-text-subtle);
  white-space: nowrap;
}
.tk-tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--color-line-strong);
  border-radius: 6px;
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.tk-tag--A {
  border-color: var(--color-primary);
  color: var(--color-primary-dark);
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
}
.tk-tag--R {
  border-color: rgb(var(--v-theme-error), 0.5);
  color: rgb(var(--v-theme-error));
}
</style>
