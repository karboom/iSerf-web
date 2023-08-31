import { defineStore } from 'pinia'
import agent from 'superagent'

export const use_gen_view_store = defineStore('gen_view', {
    state: ()=>({
        result: '',
        ddl_file: [],
        base_table: ''
    }),
    getters: {

    },
    actions: {
        get_result (ddl) {
            console.log(ddl)
            this.result = ddl
        }
    }
})

