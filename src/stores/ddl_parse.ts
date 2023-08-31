import { defineStore , acceptHMRUpdate} from 'pinia'
import agent from 'superagent'
import {read_file} from "@/utils/browser";

export const use_ddl_parse_store = defineStore('ddl_parse', {
    state: ()=>({
        ddl_text: "",
        folder_path: '',
        folder_tree: [],
        current_file: {name: "", content: "", path: '', lang: 'txt'},
        ddl_file: []
    }),
    getters: {

    },
    actions: {
        async read_ddl_text([file]){
            // 创建FileReader对象
            console.log(file)
            const content = await read_file(file.raw)

            this.ddl_text = content
        },
        async parse_ddl_text() {
            const res = await agent.post("http://127.0.0.1:12601/user/parse_ddl").send({
                ddl_text: this.ddl_text
            })

            await this.list_folder(res.body.path)
        },
        async focus_file([path]) {
            const res = await agent.get(`http://127.0.0.1:12601/user/read_file?path=${path}`)

            this.current_file = {
                path,
                content: res.body.content,
                lang: 'java'
            }
        },
        async list_folder([path]) {
            const res = await agent.get(`http://127.0.0.1:12601/user/read_dir?path=${path}`)
            console.log(res)
            this.folder_tree = [res.body]
        },

    }
})

