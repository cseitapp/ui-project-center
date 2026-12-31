<template>
  <!-- Add or edit a notification type: what the community app shows for it (picture on a colour)
       and the group (Android channel, push switch) it belongs to -->
  <v-dialog v-model="open" max-width="600" :fullscreen="phone" scrollable>
    <v-card rounded="lg" class="nt">
      <header class="nt__head">
        <h2 class="nt__title">{{ editing ? $t("editNotificationType") : $t("addNotificationType") }}</h2>
        <v-btn icon="" variant="text" size="small" :aria-label="$t('Close')" @click="open = false">
          <Icon name="material-symbols:close-rounded" size="1.25rem" />
        </v-btn>
      </header>

      <v-card-text class="nt__body">
        <!-- How it looks in the app's list -->
        <div class="nt-preview" aria-hidden="true">
          <notification-type-badge :picture="picture" :color="color" :size="44" />
          <span class="nt-preview__text">
            <span class="nt-preview__name">{{ name.trim() || $t("notificationTypeName") }}</span>
            <span class="nt-preview__desc">{{ $t("previewInApp") }}</span>
          </span>
        </div>

        <v-form ref="form" @submit.prevent="onSave">
          <div class="nt__row">
            <v-text-field
              v-model="code"
              :label="$t('code')"
              :disabled="editing"
              :hint="editing ? $t('typeCodeLocked') : $t('typeCodeHint')"
              persistent-hint
              :rules="[(v: string) => isTypeCode(v) || $t('typeCodeHint')]"
              maxlength="100"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              class="nt__mono"
              @update:model-value="code = normCode($event)"
            />
            <v-select
              v-model="group"
              :items="groupItems"
              :label="$t('notificationGroup')"
              :rules="[(v: string) => !!v || $t('required')]"
              variant="outlined"
              density="comfortable"
              rounded="lg"
            />
          </div>
          <v-text-field
            v-model="name"
            :label="$t('notificationTypeName')"
            :rules="[(v: string) => !!(v ?? '').trim() || $t('required')]"
            :counter="200"
            maxlength="200"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            class="mt-2"
          />

          <div class="nt__row mt-2">
            <v-text-field
              v-model="color"
              :label="$t('backgroundColor')"
              :rules="[(v: string) => !v || isHexColor(v) || $t('colorHint')]"
              placeholder="#0059FF"
              maxlength="7"
              variant="outlined"
              density="comfortable"
              rounded="lg"
              class="nt__mono"
            >
              <template #prepend-inner>
                <label class="nt-swatch" :style="{ background: colorOk ? color : 'transparent' }">
                  <input
                    type="color"
                    :value="colorOk ? color : '#0059FF'"
                    :aria-label="$t('pickColor')"
                    @input="color = ($event.target as HTMLInputElement).value.toUpperCase()"
                  />
                </label>
              </template>
            </v-text-field>
            <v-switch v-model="active" color="primary" density="compact" hide-details inset class="nt__switch">
              <template #label>{{ active ? $t("statusOn") : $t("statusOff") }}</template>
            </v-switch>
          </div>

          <div class="nt-pics">
            <div class="nt-pics__head">
              <span class="nt-pics__label">{{ $t("picture") }}</span>
              <v-btn variant="text" color="primary" size="small" rounded="lg" class="text-none ml-auto" @click="uploadOpen = true">
                <Icon name="material-symbols:upload-rounded" size="1.1rem" class="mr-1" />
                {{ $t("upload") }}
              </v-btn>
            </div>
            <div class="nt-pics__grid" role="radiogroup" :aria-label="$t('picture')">
              <button
                type="button"
                role="radio"
                :aria-checked="!picture"
                :class="['nt-pic', { 'nt-pic--on': !picture }]"
                @click="picture = ''"
              >
                <Icon name="material-symbols:hide-image-outline-rounded" size="1.3rem" />
                <span class="nt-pic__name">{{ $t("noPicture") }}</span>
              </button>
              <button
                v-for="f in pictures"
                :key="f"
                type="button"
                role="radio"
                :aria-checked="picture == f"
                :class="['nt-pic', { 'nt-pic--on': picture == f }]"
                :title="fileName(f)"
                @click="picture = f"
              >
                <!-- On the chosen colour, as the app shows it (pictures are often white) -->
                <span v-if="!broken.has(f)" class="nt-pic__bg" :style="{ background: colorOk ? color : 'var(--color-text-subtle)' }">
                  <img :src="pictureUrl(f)" alt="" class="nt-pic__img" loading="lazy" @error="broken.add(f)" />
                </span>
                <Icon v-else name="material-symbols:broken-image-outline-rounded" size="1.3rem" />
                <span class="nt-pic__name">{{ fileName(f) }}</span>
              </button>
            </div>
          </div>

          <p v-if="error" class="nt__error" role="alert">
            <Icon name="material-symbols:error-outline-rounded" size="1rem" />
            {{ error }}
          </p>
          <button type="submit" hidden />
        </v-form>
      </v-card-text>

      <footer class="nt__foot">
        <v-btn variant="outlined" rounded="lg" class="text-none nt__neutral" @click="open = false">{{ $t("Cancel") }}</v-btn>
        <v-btn color="primary" variant="flat" rounded="lg" class="text-none" :loading="saving" @click="onSave">
          {{ $t("Save") }}
        </v-btn>
      </footer>
    </v-card>

    <file-upload-dialog
      v-model="uploadOpen"
      :file-path="folder"
      @on-close="uploadOpen = false"
      @on-upload-success="onUploaded"
    />
  </v-dialog>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const props = defineProps<{ codes: NotificationCodeModel[] }>();
const emit = defineEmits<{ saved: [] }>();

const nuxtApp: any = useNuxtApp();
const { xs: phone } = useDisplay();
const loginStore = useLoginStore();
const fileStore = useFileStore();

const open = ref(false);
const form = ref();
const editing = ref(false);
const code = ref("");
const name = ref("");
const group = ref<string | null>(null);
const color = ref("");
const active = ref(true);
const picture = ref("");
const pictures = ref<string[]>([]);
// Pictures whose file failed to load
const broken = reactive(new Set<string>());
const error = ref("");
const saving = ref(false);
const uploadOpen = ref(false);

const folder = computed(() => pictureFolder(nuxtApp.$env.projectID));
const colorOk = computed(() => isHexColor(color.value));
const fileName = (path: string) => path.split("/").pop() ?? path;
// Inactive groups stay selectable for a type already in one
const groupItems = computed(() =>
  props.codes
    .filter((c) => (c.NOTI_STATUS ?? "A") == "A" || c.NOTI_CODE == group.value)
    .map((c) => ({ value: c.NOTI_CODE, title: `${c.NOTI_NAME ?? c.NOTI_CODE} · ${c.NOTI_CODE}` }))
);

const loadPictures = async () => {
  const files: FileInfoModel[] = (await fileStore.acGetFileList({ path: folder.value })) ?? [];
  const list = files.map((f) => folder.value + "/" + f.name);
  // A picture saved elsewhere stays in the list so it is not lost on save
  if (picture.value && !list.includes(picture.value)) list.unshift(picture.value);
  pictures.value = list;
};
const onUploaded = async () => {
  uploadOpen.value = false;
  await loadPictures();
};

const show = (t: NotificationTypeModel | null) => {
  editing.value = !!t;
  code.value = t?.N_TYPE_CODE ?? "";
  name.value = t?.N_TYPE_NAME ?? "";
  group.value = t?.N_TYPE_GROUP ?? null;
  color.value = t?.BG_COLOR ?? "";
  active.value = t ? (t.N_STATUS ?? "A") == "A" : true;
  picture.value = t?.N_PICTURE ?? "";
  error.value = "";
  open.value = true;
  loadPictures();
  nextTick(() => form.value?.resetValidation());
};
defineExpose({ openAdd: () => show(null), openEdit: (t: NotificationTypeModel) => show(t) });

const onSave = async () => {
  if (saving.value) return;
  const { valid } = await form.value.validate();
  if (!valid) return;
  saving.value = true;
  const result: ResponseModel = await notificationService.saveType({
    code: normCode(code.value),
    name: name.value.trim(),
    picture: picture.value,
    status: active.value ? "A" : "U",
    color: color.value.trim().toUpperCase(),
    group: group.value,
    // The server sets this from the session; sent for setups with the permission check off
    user: loginStore.loginUser?.USER_NAME,
    action: editing.value ? ACTION_CODE.UPDATE : ACTION_CODE.INSERT,
  });
  saving.value = false;
  if (result.ERROR_CODE != "00") {
    error.value = result.ERROR_CODE + ": " + result.ERROR_DESC;
    return;
  }
  open.value = false;
  nuxtApp.$openAlert("S", result.ERROR_CODE + ": " + result.ERROR_DESC).then(() => emit("saved"));
};
</script>

<style scoped>
.nt__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px 24px;
}
.nt__title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-strong);
}
.nt__body {
  padding: 8px 24px 16px !important;
}
.nt__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}
.nt__mono :deep(input) {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
}
.nt__switch {
  margin-top: 8px;
}

.nt-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid var(--color-line);
  border-radius: 10px;
  background: var(--color-surface-page);
}
.nt-preview__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.nt-preview__name {
  font-weight: 600;
  color: var(--color-text-strong);
  overflow-wrap: anywhere;
}
.nt-preview__desc {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}

.nt-swatch {
  position: relative;
  display: inline-block;
  width: 22px;
  height: 22px;
  border: 1px solid var(--color-line-strong);
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
}
.nt-swatch input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.nt-swatch:focus-within {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.nt-pics {
  margin-top: 12px;
}
.nt-pics__head {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}
.nt-pics__label {
  font-size: var(--font-size-small);
  font-weight: 600;
  color: var(--color-text-subtle);
}
.nt-pics__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 8px;
  max-height: 228px;
  overflow-y: auto;
  padding: 2px;
}
.nt-pic {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 72px;
  padding: 8px 4px;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text-subtle);
  cursor: pointer;
}
.nt-pic:hover {
  background: var(--color-surface-page);
}
.nt-pic:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
.nt-pic--on {
  border-color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  color: var(--color-primary-dark);
}
.nt-pic__bg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
}
.nt-pic__img {
  width: 22px;
  height: 22px;
  object-fit: contain;
}
.nt-pic__name {
  max-width: 100%;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nt__error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: rgb(var(--v-theme-error));
  font-size: var(--font-size-small);
}
.nt__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--color-line);
}
.nt__neutral {
  border-color: var(--color-line-strong);
  color: var(--color-text-strong);
}
@media (max-width: 599px) {
  .nt__row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
