// $openAlert(type, message): one dialog for the whole app (components/feedback/alert.vue).
//   E error, W warning, I info: OK only. Q question: OK resolves, Cancel rejects.
//   A / R: with a description / reason box (R must be filled), given back as { val, msg }.
//   S success: a toast that goes away by itself (components/feedback/toast.vue); the promise
//   resolves at once, so `.then(load)` runs without waiting for a click.
export default defineNuxtPlugin(() => {
  const msg = useState("msg", () => {
    return {
      state: {
        dialog: false,
        resolve: ({ val: boolean, msg: string }: any) => {},
        reject: (val: boolean) => {},
        message: "",
        title: "",
        type: "I",
        description: "",
        options: {
          color: "primary",
          width: 290,
          zIndex: 200,
        },
      },
      toast: {
        open: false,
        message: "",
        // A new toast replaces the one shown; the key restarts its timer
        key: 0,
      },
    };
  });
  return {
    provide: {
      alertState: msg.value.state,
      toastState: msg.value.toast,
      openAlert: (type: string, message: string) => {
        if (type == "S") {
          const toast = msg.value.toast;
          toast.message = message;
          toast.key++;
          toast.open = true;
          return Promise.resolve({ val: true, msg: "" });
        }
        msg.value.state.dialog = true;
        msg.value.state.type = type;
        msg.value.state.message = message;
        msg.value.state.description = "";
        return new Promise<any>((resolve, reject) => {
          msg.value.state.resolve = resolve;
          msg.value.state.reject = reject;
        });
      },
      alertAgree: () => {
        msg.value.state.resolve({
          val: true,
          msg: msg.value.state.description,
        });
        msg.value.state.dialog = false;
        msg.value.state.description = "";
      },
      alertCancel: () => {
        if (msg.value.state.type == "Q") {
          msg.value.state.reject(true);
        }
        msg.value.state.dialog = false;
        msg.value.state.description = "";
      },
    },
  };
});
