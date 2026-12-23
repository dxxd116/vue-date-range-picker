# VueRangedatePicker

A date range picker for Vue 3.5+, with compact mode and preset ranges.
This branch requires Vue 3. Build it locally before using the examples below.
The previously published Vue 2 release uses a different installation API.

## Development

Use Node.js 24.15+ with Corepack and the Yarn version pinned in package.json.

```sh
corepack enable
yarn install --immutable
yarn test
yarn audit
```

`yarn test` builds the library and runs the DOM tests. Open `demo/index.html`
after building. Run `yarn dev` to rebuild on changes and refresh the page
to see updates. Run `yarn build` for production assets.

## Usage

With the built package installed in a Vue 3 project, register the plugin
before mounting the app. Import the stylesheet once.

```js
import { createApp } from 'vue'
import App from './App.vue'
import VueRangedatePicker from 'vue-rangedate-picker-xingliang'
import 'vue-rangedate-picker-xingliang/dist/vue-rangedate-picker.css'

createApp(App).use(VueRangedatePicker).mount('#app')
```

### Browser

```html
<link rel="stylesheet" href="./dist/vue-rangedate-picker.css">
<div id="app"><vue-rangedate-picker></vue-rangedate-picker></div>
<script src="./node_modules/vue/dist/vue.global.js"></script>
<script src="./dist/vue-rangedate-picker.min.js"></script>
<script>Vue.createApp({}).use(VueRangedatePicker).mount('#app')</script>
```

### Available Events

You can catch these below Events to `<vue-rangedate-picker @events="events"></vue-rangedate-picker>` template :

+ **selected**

  *Description* : function that will `$emit` when datepicker set value, this function will get parameter response :
  ```javascript
  {
    start: new Date(2018, 05, 01)  //Date are actually 1 day after the displayed Date
    end: new Date(2018, 05, 31)    //Date are actually 1 day after the displayed Date 
  
  }
  ```

### Available Props

You can pass these below props to `<vue-rangedate-picker :props="props"></vue-rangedate-picker>` template :
+ **currentDateRange** 

  The current date range you want to display in the range picker. 

  Please be aware that you need to add 1 day more to the desired date range

  in order to properly dispaly the date range 
  
  Because the dispalyed date range is actually deducted by 1 internally.
  

+ **configs**

  *Description* : -

  *Type* : Object

  *Default Value* : `{}`

+ **i18n**

  *Description* : For text translation (currently: ID/EN)

  *Type* : String

  *Default Value* : `'EN'`

  *Component Example* : `<vue-rangedate-picker i18n="ID" />`

+ **months**

  *Description* : Array of months name

  *Type* : Array

  *Default Value* : 
  ```javascript
  EN: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ID: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
  ```

  *Component Example* : `<vue-rangedate-picker :months="['Enero', 'Febrero', 'Marzo', ...]" />`

+ **shortDays**

  *Description* : Array of days name in short

  *Type* : Array

  *Default Value* : 
  ```javascript
  EN: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ID: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
  ```

+ **captions**

  *Description* : Object for text title and OK button

  *Type* : Object

  *Default Value* : 
  ```javascript
  {
    'title': 'Choose Dates',
    'ok_button': 'Apply'
  }
  ```

+ **format**

  *Description* : Date format

  *Type* : String

  *Default Value* : `'DD MMM YYYY'`

  *Component Example* : `<vue-rangedate-picker months="YYYY-MM-DD" />`

+ **styles**

  *Description* : -

  *Type* : Object

  *Default Value* : 
  ```javascript
  {
    daysWeeks: 'calendar_weeks',
    days: 'calendar_days',
    daysSelected: 'calendar_days_selected',
    daysInRange: 'calendar_days_in-range',
    firstDate: 'calendar_month_left',
    secondDate: 'calendar_month_right',
    presetRanges: 'calendar_preset-ranges'
  }
  ```

+ **initRange**

  *Description* : Initial date range (start date & end date) for date range picker.

  *Type* : Object

  *Default Value* : `null`

  Example Object : 
  ```javascript
  {
    start: new Date(this.initRange.start),
    end: new Date(this.initRange.end)
  }
  ```


  *Component Example* : `<vue-rangedate-picker :initRange="initialRange" />`
  ```
  // initial 7 day range
  const n = new Date();
  const start = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 5);
  const end = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  {
    start: start,
    end: end
  }
  ```

+ **startActiveMonth**

  *Description* : Month will be shown in first launch

  *Type* : Number

  *Default Value* : `new Date().getMonth()`

+ **startActiveYear**

  *Description* : Year will be shown in first launch

  *Type* : Number

  *Default Value* : `new Date().getFullYear()`

+ **presetRanges**

  *Description* : Set of objects that will shown as quick selection of daterange

  *Type* : Object

  Example Object : 
  ```javascript
  {
    today: function () {
      const n = new Date()
      const startToday = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0)
      const endToday = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 23, 59)
      return {
        label: presetRangeLabel[i18n].today,
        active: false,
        dateRange: {
          start: startToday,
          end: endToday
        }
      }
    }
  }
  ```

  *Default Value* : 
  ```javascript
  {
    today: function () {
      return {
        // label: 'string', active: 'boolean', dateRange: {start: date, end: end}
      }
    },
    thisMonth: function () {},
    lastMonth: function () {},
    last7days: function () {},
    last30days: function () {}
  }
  ```

+ **compact**

  *Description* : Set to `'true'` if you want to make datepicker always shown in compact mode

  *Type* : String

  *Default Value* : `'false'`

+ **righttoleft**

  *Description* : Set to `'true'` if you want datepicker shown align to `right`

  *Type* : String

  *Default Value* : `'false'`

## License

[MIT](http://opensource.org/licenses/MIT)
