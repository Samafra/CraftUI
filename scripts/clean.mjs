import {rm} from "node:fs/promises";
// Only generated output, including the former A.1 output directory.
for(const dir of ["dist","packages/tokens/dist","packages/theme/dist","packages/icons/dist","packages/react/dist","apps/catalog/dist","apps/crud/dist"]) {
  await rm(new URL(`../${dir}`,import.meta.url),{recursive:true,force:true});
}
