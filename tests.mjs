import {tests} from './model.mjs';
const results=tests(); console.table(results); if(results.some(x=>!x.pass))process.exitCode=1;
