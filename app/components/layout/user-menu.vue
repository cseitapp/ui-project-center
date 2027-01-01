<template>
  <!-- The signed-in user: name, team, the user guide and sign out -->
  <v-menu location="bottom end" offset="8" :close-on-content-click="true">
    <template v-slot:activator="{ props: activator }">
      <!-- The user's name sits beside the picture; phones show the picture alone -->
      <v-btn
        v-bind="activator"
        variant="text"
        height="48"
        rounded="lg"
        :aria-label="$t('account')"
        class="user-menu__button px-1 px-sm-2"
      >
        <div class="user-menu__label d-none d-sm-block mr-3">
          <p class="user-menu__label-name">{{ fullName }}</p>
          <p class="user-menu__team">{{ user?.TEAM_NAME }}</p>
        </div>
        <base-avatar :picture="user?.PICTURE" size="36" />
      </v-btn>
    </template>

    <v-card rounded="lg" min-width="280" class="user-menu">
      <div class="d-flex align-center pa-4">
        <base-avatar :picture="user?.PICTURE" size="48" class="mr-3 flex-shrink-0" />
        <div class="user-menu__who">
          <p class="user-menu__name">{{ fullName }}</p>
          <p class="user-menu__team">{{ user?.TEAM_NAME }}</p>
          <v-chip :text="user?.USER_NAME" size="x-small" variant="tonal" label class="mt-1" />
        </div>
      </div>
      <div class="d-md-none d-flex flex-wrap ga-2 px-4 pb-3">
        <layout-language-switch class="d-sm-none" />
        <layout-theme-switch />
      </div>
      <v-divider />
      <v-list density="compact" nav>
        <!-- Branch managers and assistants: also for GENERAL users, who have no side menu -->
        <v-list-item v-if="isBranchManager" to="/branch/users" rounded="lg">
          <template v-slot:prepend>
            <Icon name="material-symbols:location-away-outline-rounded" size="1.25rem" class="mr-3 user-menu__icon" />
          </template>
          <v-list-item-title class="user-menu__item">{{ $t("branchUsersMenu") }}</v-list-item-title>
        </v-list-item>
        <v-list-item to="/guideline" rounded="lg">
          <template v-slot:prepend>
            <Icon name="material-symbols:menu-book-outline-rounded" size="1.25rem" class="mr-3 user-menu__icon" />
          </template>
          <v-list-item-title class="user-menu__item">{{ $t("guidelineMenu") }}</v-list-item-title>
        </v-list-item>
        <v-list-item rounded="lg" base-color="error" @click="logout">
          <template v-slot:prepend>
            <Icon name="material-symbols:logout-rounded" size="1.25rem" class="mr-3" />
          </template>
          <v-list-item-title class="user-menu__item">{{ $t("logOut") }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";

const nuxtApp: any = useNuxtApp();
const loginStore = useLoginStore();
const { locale } = useI18n();

const user = computed(() => loginStore.user);
const { isBranchManager } = useBranchManager();
const fullName = computed(() =>
  locale.value == "en" && user.value?.FULL_NAME_EN ? user.value.FULL_NAME_EN : user.value?.FULL_NAME_LA
);

function logout() {
  nuxtApp
    .$openAlert("Q", nuxtApp.$t("AreYouSureToLogout"))
    .then(async () => {
      await loginStore.logOutSystem();
      nuxtApp.$router.push("/");
    })
    .catch(() => {});
}
</script>

<style scoped>
.user-menu__button {
  text-transform: none;
  letter-spacing: 0;
  min-width: 0;
}
.user-menu__label {
  max-width: 220px;
  text-align: right;
  line-height: 1.3;
}
.user-menu__label-name {
  font-size: var(--font-size-root);
  font-weight: 600;
  color: var(--color-text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-menu__team {
  font-size: var(--font-size-small);
  color: var(--color-text-subtle);
}
.user-menu__who {
  min-width: 0;
}
.user-menu__name {
  font-weight: 600;
  color: var(--color-text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-menu__item {
  font-size: var(--font-size-root) !important;
  line-height: 1.4;
}
.user-menu__icon {
  color: var(--color-icon);
}
</style>
