Vue.createApp({
  data () {
    return {
      selectedDate: {
        start: '',
        end: ''
      }
    }
  },
  methods: {
    onDateSelected: function (daterange) {
      this.selectedDate = daterange
    }
  }
}).use(VueRangedatePicker).mount("#app")
