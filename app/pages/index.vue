<template>
  <div class="lg-page">
    <!-- Sign-in: the brand on the left (hidden on phones), the form on the right -->
    <section id="particles-js" class="lg-brand" aria-hidden="true">
      <div class="lg-brand__text">
        <img src="~/assets/img/logo/logo_cse_white.png" alt="" class="lg-brand__logo" />
        <p class="lg-brand__name">{{ $t("projectName") }}</p>
        <p class="lg-brand__tagline">{{ $t("loginTagline") }}</p>
      </div>
    </section>

    <div class="lg-side">
      <div class="lg-side__top">
        <layout-theme-switch />
        <layout-language-switch />
      </div>

      <div class="lg-form-wrap">
        <div class="lg-mobile-brand">
          <img :src="dark ? logoWhite : logo" :alt="$t('projectName')" class="lg-mobile-brand__logo" />
          <p class="lg-mobile-brand__name">{{ $t("projectName") }}</p>
        </div>

        <h1 class="lg-title">{{ $t("login") }}</h1>
        <p class="lg-sub">{{ $t("loginFormSub") }}</p>

        <v-form ref="myForm" class="lg-form" @submit.prevent="onSubmit">
          <label class="lg-label" for="login-id">{{ $t("UserName") }}</label>
          <v-text-field
            id="login-id"
            ref="idField"
            v-model="txtUserName"
            autocomplete="username"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            :rules="[(v: any) => $userNameTextFieldRule(v)]"
            @update:model-value="message = null"
          >
            <template #prepend-inner>
              <Icon name="material-symbols:badge-outline-rounded" size="1.2rem" class="lg-field-icon" />
            </template>
          </v-text-field>

          <label class="lg-label" for="login-password">{{ $t("Password") }}</label>
          <v-text-field
            id="login-password"
            ref="passwordField"
            v-model="txtPassword"
            autocomplete="current-password"
            :type="showPw ? 'text' : 'password'"
            variant="outlined"
            density="comfortable"
            rounded="lg"
            :rules="[(v: any) => $passwordTextFieldRule(v), (v: any) => $countMinRule(v, 6)]"
            @keydown="onPasswordKey"
            @keyup="onPasswordKey"
            @blur="capsLock = false"
            @update:model-value="message = null"
          >
            <template #prepend-inner>
              <Icon name="material-symbols:lock-outline-rounded" size="1.2rem" class="lg-field-icon" />
            </template>
            <template #append-inner>
              <button
                type="button"
                class="lg-eye"
                :aria-label="$t(showPw ? 'hidePassword' : 'showPassword')"
                :aria-pressed="showPw"
                @click="showPw = !showPw"
              >
                <Icon
                  :name="showPw ? 'material-symbols:visibility-outline-rounded' : 'material-symbols:visibility-off-outline-rounded'"
                  size="1.2rem"
                />
              </button>
            </template>
          </v-text-field>
          <p v-if="capsLock" class="lg-caps" role="status">
            <Icon name="material-symbols:keyboard-capslock-rounded" size="1.1rem" class="lg-caps__icon" />
            {{ $t("capsLockOn") }}
          </p>

          <v-checkbox
            v-model="rememberId"
            :label="$t('rememberEmployeeId')"
            color="primary"
            density="compact"
            hide-details
            class="lg-remember"
          />

          <div v-if="message" class="lg-error" role="alert">
            <Icon name="material-symbols:error-outline-rounded" size="1.2rem" class="lg-error__icon" />
            <p class="lg-error__text">
              {{ message.text }}
              <span v-if="message.code" class="lg-error__code">({{ message.code }})</span>
            </p>
          </div>

          <v-btn
            type="submit"
            color="primary"
            variant="flat"
            rounded="lg"
            height="44"
            block
            class="text-none lg-submit"
            :loading="busy"
          >
            {{ $t("login") }}
          </v-btn>
        </v-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import logo from "~/assets/img/logo/logo_cse.png";
import logoWhite from "~/assets/img/logo/logo_cse_white.png";

const nuxtApp: any = useNuxtApp();
const { t } = useI18n();
const loginStore = useLoginStore();
const menuStore = useMenuStore();
const { dark } = useThemeMode();

const myForm = ref<any>(null);
const idField = ref<any>(null);
const passwordField = ref<any>(null);

const txtUserName = ref("");
const txtPassword = ref("");
const showPw = ref(false);
const capsLock = ref(false);
const rememberId = ref(false);
const busy = ref(false);
const message = ref<LoginMessage | null>(null);

const onPasswordKey = (e: KeyboardEvent) => {
  if (typeof e.getModifierState == "function") capsLock.value = e.getModifierState("CapsLock");
};

onMounted(() => {
  const kept = readRememberedId(localStorage);
  rememberId.value = !!kept;
  txtUserName.value = kept;
  nextTick(() => (kept ? passwordField.value : idField.value)?.focus());
  startParticles();
});

const fail = (outcome: { ERROR_CODE?: string; ERROR_DESC?: string } | null) => {
  message.value = loginMessage(outcome, { failed: t("loginFailed"), unreachable: t("serverUnreachable") });
  busy.value = false;
};

const onSubmit = async () => {
  if (busy.value) return;
  const { valid } = await myForm.value.validate();
  if (!valid) return;
  busy.value = true;
  message.value = null;
  const userName = txtUserName.value.trim();
  let result: ResponseModel;
  try {
    result = await loginStore.loginSystem({ userName, password: txtPassword.value });
  } catch {
    return fail(null);
  }
  if (result.ERROR_CODE != "00") return fail(result);
  keepRememberedId(localStorage, userName, rememberId.value);
  try {
    await menuStore.acGetLoginMenuList({ project_id: nuxtApp.$env.projectID, role_id: loginStore.user?.ROLE_ID });
  } catch {
    return fail(null);
  }
  await nuxtApp.$router.push("/home");
};

// The moving network behind the brand; particles.js comes from /js/particles.min.js
const startParticles = () => {
  const particlesJS = (window as any).particlesJS;
  if (typeof particlesJS != "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  particlesJS("particles-js", {
    particles: {
      number: { value: 40, density: { enable: true, value_area: 1000 } },
      color: { value: "#ffffff" },
      shape: { type: "circle" },
      opacity: { value: 0.4 },
      size: { value: 2.5, random: true },
      line_linked: { enable: true, distance: 150, color: "#ffffff", opacity: 0.3, width: 1 },
      move: { enable: true, speed: 1.2, out_mode: "out" },
    },
    interactivity: { detect_on: "canvas", events: { onhover: { enable: false }, onclick: { enable: false }, resize: true } },
    retina_detect: true,
  });
};
</script>

<style scoped>
.lg-page {
  display: flex;
  min-height: calc(100dvh - var(--v-layout-bottom, 0px));
  background: var(--color-surface);
}

/* Brand side */
.lg-brand {
  position: relative;
  flex: 1 1 55%;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
  background-color: var(--color-primary-dark);
  background-image: url("~/assets/img/bg/login-bg.jpg");
  background-size: cover;
  background-position: 50% 50%;
}
/* Darkens the bright lower part of the picture so the white text stays readable */
.lg-brand::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgb(0 20 45 / 0.85) 0%, rgb(0 20 45 / 0.35) 45%, transparent 70%);
  pointer-events: none;
}
/* particles.js draws its canvas inside the section: keep it under the text */
.lg-brand :deep(canvas) {
  position: absolute;
  inset: 0;
}
.lg-brand__text {
  position: relative;
  z-index: 1;
  padding: 48px 56px 64px;
  color: #ffffff;
  pointer-events: none;
}
.lg-brand__logo {
  display: block;
  height: 56px;
  margin-bottom: 28px;
}
.lg-brand__name {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.15;
}
.lg-brand__tagline {
  margin-top: 8px;
  max-width: 42ch;
  font-size: 16px;
  opacity: 0.85;
}

/* Form side */
.lg-side {
  flex: 0 0 480px;
  display: flex;
  flex-direction: column;
  padding: 20px 24px 32px;
}
.lg-side__top {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.lg-form-wrap {
  width: 100%;
  max-width: 360px;
  margin: auto;
  padding: 24px 0;
}
.lg-mobile-brand {
  display: none;
}
.lg-title {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-text-strong);
}
.lg-sub {
  margin-bottom: 24px;
  color: var(--color-text-subtle);
}
.lg-label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: var(--color-text-strong);
}
.lg-field-icon {
  color: var(--color-text-subtle);
}
.lg-eye {
  display: inline-flex;
  padding: 4px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--color-text-subtle);
  cursor: pointer;
}
.lg-eye:focus-visible {
  outline: 2px solid var(--color-primary);
}
.lg-caps {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: -14px 0 8px;
  font-size: var(--font-size-small);
  color: var(--color-text-strong);
}
/* The warning yellow is too light for text: the icon carries it */
.lg-caps__icon {
  color: rgb(var(--v-theme-warning));
}
.lg-remember {
  margin: -6px 0 16px -8px;
}
.lg-error {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  padding: 10px 12px;
  border: 1px solid rgb(var(--v-theme-error), 0.3);
  border-radius: 8px;
  background: rgb(var(--v-theme-error), 0.06);
}
.lg-error__icon {
  flex: none;
  margin-top: 1px;
  color: rgb(var(--v-theme-error));
}
.lg-error__text {
  color: var(--color-text-strong);
}
.lg-error__code {
  color: var(--color-text-subtle);
  font-size: var(--font-size-small);
}
.lg-submit {
  letter-spacing: 0;
  font-weight: 600;
}

@media (max-width: 960px) {
  .lg-brand {
    display: none;
  }
  .lg-side {
    flex: 1 1 auto;
    background: var(--color-surface-page);
  }
  .lg-form-wrap {
    padding: 24px 20px;
    border: 1px solid var(--color-line);
    border-radius: 12px;
    background: var(--color-surface);
  }
  .lg-mobile-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
  }
  .lg-mobile-brand__logo {
    height: 36px;
  }
  .lg-mobile-brand__name {
    font-weight: 600;
    color: var(--color-title);
  }
}
</style>
