<template>
  <!-- The app's one alert ($openAlert). Success (S) is a toast instead: feedback/toast.vue -->
  <v-dialog v-model="$alertState.dialog" max-width="440" persistent :retain-focus="true">
    <v-card
      class="fb-alert"
      rounded="lg"
      role="alertdialog"
      :aria-labelledby="ids.title"
      :aria-describedby="ids.text"
      @keydown.esc.stop="onCancel"
      @keydown.enter="onEnter"
    >
      <div class="fb-alert__body">
        <span :class="['fb-alert__icon', `fb-alert__icon--${look.tone}`]" aria-hidden="true">
          <Icon :name="look.icon" size="1.5rem" />
        </span>
        <div class="fb-alert__text">
          <h2 :id="ids.title" class="fb-alert__title">{{ $t(look.title) }}</h2>
          <p :id="ids.text" class="fb-alert__message">{{ $alertState.message }}</p>
          <v-form v-if="withNote" ref="noteForm" class="mt-3" @submit.prevent>
            <v-textarea
              v-model="$alertState.description"
              :label="$alertState.type == 'A' ? $t('description') : $t('reason')"
              rows="3"
              variant="outlined"
              rounded="lg"
              color="primary"
              auto-grow
              :rules="$alertState.type == 'R' ? [(v: any) => $textFieldRule(v)] : []"
            />
          </v-form>
        </div>
      </div>
      <footer class="fb-alert__foot">
        <v-btn
          v-if="asks"
          variant="outlined"
          rounded="lg"
          class="text-none fb-alert__cancel"
          @click="onCancel"
        >
          {{ $t("Cancel") }}
        </v-btn>
        <v-btn ref="okBtn" :color="look.button" variant="flat" rounded="lg" class="text-none fb-alert__ok" @click="onAgree">
          {{ $t("OK") }}
        </v-btn>
      </footer>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
const nuxtApp: any = useNuxtApp();
const noteForm = ref();
const okBtn = ref();
const uid = useId();
const ids = { title: `${uid}-title`, text: `${uid}-text` };

type Look = { icon: string; tone: string; title: string; button: string };
const LOOKS: Record<string, Look> = {
  E: { icon: "material-symbols:error-outline-rounded", tone: "error", title: "Error", button: "primary" },
  W: { icon: "material-symbols:warning-outline-rounded", tone: "warning", title: "Warning", button: "primary" },
  I: { icon: "material-symbols:info-outline-rounded", tone: "info", title: "Info", button: "primary" },
  Q: { icon: "material-symbols:help-outline-rounded", tone: "primary", title: "alertConfirm", button: "primary" },
  A: { icon: "material-symbols:edit-note-outline-rounded", tone: "primary", title: "alertConfirm", button: "primary" },
  R: { icon: "material-symbols:edit-note-outline-rounded", tone: "primary", title: "alertConfirm", button: "primary" },
};
const look = computed(() => LOOKS[nuxtApp.$alertState.type] ?? LOOKS.I!);
// Q, A and R ask: OK goes on, Cancel stops
const asks = computed(() => ["Q", "A", "R"].includes(nuxtApp.$alertState.type));
const withNote = computed(() => ["A", "R"].includes(nuxtApp.$alertState.type));

const onAgree = async () => {
  if (nuxtApp.$alertState.type == "R") {
    const { valid } = await noteForm.value.validate();
    if (!valid) return;
  }
  nuxtApp.$alertAgree();
};
// Esc: Cancel when it asks, otherwise the same as OK (so a waiting .then still runs)
const onCancel = () => (asks.value ? nuxtApp.$alertCancel() : nuxtApp.$alertAgree());
// Enter: OK, but a new line in the reason box
const onEnter = (e: KeyboardEvent) => {
  if ((e.target as HTMLElement)?.tagName == "TEXTAREA") return;
  e.preventDefault();
  onAgree();
};

// Focus OK when it opens, so Enter and screen readers start there
watch(
  () => nuxtApp.$alertState.dialog,
  (open) => {
    if (open && !withNote.value) nextTick(() => setTimeout(() => okBtn.value?.$el?.focus(), 50));
  }
);
</script>

<style scoped>
.fb-alert__body {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 24px 16px;
}
.fb-alert__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
}
.fb-alert__icon--error {
  background: rgba(var(--v-theme-error), 0.1);
  color: rgb(var(--v-theme-error));
}
.fb-alert__icon--warning {
  background: rgba(var(--v-theme-warning), 0.14);
  color: rgb(var(--v-theme-warning));
}
.fb-alert__icon--info {
  background: rgba(var(--v-theme-info), 0.1);
  color: rgb(var(--v-theme-info));
}
.fb-alert__icon--primary {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
}
.fb-alert__text {
  flex: 1 1 auto;
  min-width: 0;
  padding-top: 2px;
}
.fb-alert__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--color-text-strong);
}
.fb-alert__message {
  margin-top: 4px;
  max-height: 50vh;
  overflow-y: auto;
  color: var(--color-text-subtle);
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.fb-alert__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 8px 24px 20px;
}
.fb-alert__cancel {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
.fb-alert__ok {
  min-width: 96px;
}
@media (max-width: 600px) {
  .fb-alert__body {
    padding: 20px 20px 12px;
    gap: 12px;
  }
  .fb-alert__foot {
    padding: 8px 20px 16px;
  }
  .fb-alert__foot > * {
    flex: 1 1 0;
  }
}
</style>
