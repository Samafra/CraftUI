import type {AppLocale} from "./preferences";
const es={
  app:"Gestión de clientes",demo:"Datos ficticios · H.1",home:"Inicio",customers:"Clientes",new:"Nuevo cliente",detail:"Detalle del cliente",edit:"Editar cliente",
  notFound:"Página no encontrada",missing:"Cliente no encontrado",back:"Volver al listado",view:"Ver clientes",skip:"Saltar al contenido principal",
  nav:"Navegación principal",theme:"Tema",locale:"Idioma",system:"Sistema",light:"Claro",dark:"Oscuro",
  homeIntro:"Consulta y organiza tus clientes en un espacio de trabajo.",total:"Clientes de muestra",active:"Activos",inactive:"Inactivos",
  listingIntro:"Explora los registros de demostración, busca y accede al detalle o edición.",
  preview:"Demostración local",previewText:"Los registros son ficticios y de solo lectura. El servicio HTTP se incorporará en H.2.",
  draft:"Borrador de navegación",draftText:"Puedes explorar los controles. Guardar y modificar estarán disponibles en H.3; los cambios no se conservan.",
  name:"Nombre",email:"Correo electrónico",status:"Estado",date:"Fecha de alta",limit:"Límite de crédito",activeOne:"Activo",inactiveOne:"Inactivo",
  viewDetail:"Ver detalle",editAction:"Editar",unknownRoute:"La dirección no corresponde a una página de esta aplicación.",
  unknownCustomer:"El identificador no corresponde a un registro de la muestra.",breadcrumb:"Ruta de navegación",notSet:"Sin indicar",
} as const;
export type AppCopy=Readonly<Record<keyof typeof es,string>>;
const ca:AppCopy={
  app:"Gestió de clients",demo:"Dades fictícies · H.1",home:"Inici",customers:"Clients",new:"Nou client",detail:"Detall del client",edit:"Editar client",
  notFound:"Pàgina no trobada",missing:"Client no trobat",back:"Tornar al llistat",view:"Veure clients",skip:"Saltar al contingut principal",
  nav:"Navegació principal",theme:"Tema",locale:"Idioma",system:"Sistema",light:"Clar",dark:"Fosc",
  homeIntro:"Consulta i organitza els teus clients en un espai de treball.",total:"Clients de mostra",active:"Actius",inactive:"Inactius",
  listingIntro:"Explora els registres de demostració, cerca i accedeix al detall o edició.",
  preview:"Demostració local",previewText:"Els registres són ficticis i de només lectura. El servei HTTP s'incorporarà a H.2.",
  draft:"Esborrany de navegació",draftText:"Pots explorar els controls. Desar i modificar estaran disponibles a H.3; els canvis no es conserven.",
  name:"Nom",email:"Correu electrònic",status:"Estat",date:"Data d'alta",limit:"Límit de crèdit",activeOne:"Actiu",inactiveOne:"Inactiu",
  viewDetail:"Veure detall",editAction:"Editar",unknownRoute:"L'adreça no correspon a una pàgina d'aquesta aplicació.",
  unknownCustomer:"L'identificador no correspon a un registre de la mostra.",breadcrumb:"Ruta de navegació",notSet:"Sense indicar",
};
const en:AppCopy={
  app:"Customer management",demo:"Fictional data · H.1",home:"Home",customers:"Customers",new:"New customer",detail:"Customer details",edit:"Edit customer",
  notFound:"Page not found",missing:"Customer not found",back:"Back to list",view:"View customers",skip:"Skip to main content",
  nav:"Main navigation",theme:"Theme",locale:"Language",system:"System",light:"Light",dark:"Dark",
  homeIntro:"View and organise your customers in one workspace.",total:"Sample customers",active:"Active",inactive:"Inactive",
  listingIntro:"Explore the sample records, search and open a detail or edit page.",
  preview:"Local demonstration",previewText:"Records are fictional and read-only. The HTTP service will be added in H.2.",
  draft:"Navigation draft",draftText:"Explore the controls. Saving and editing will be available in H.3; changes are not retained.",
  name:"Name",email:"Email",status:"Status",date:"Registration date",limit:"Credit limit",activeOne:"Active",inactiveOne:"Inactive",
  viewDetail:"View details",editAction:"Edit",unknownRoute:"The address does not match a page in this application.",
  unknownCustomer:"The identifier does not match a sample record.",breadcrumb:"Breadcrumbs",notSet:"Not specified",
};
export const appCopy:Record<AppLocale,AppCopy>={"es-ES":es,"ca-ES":ca,"en-US":en};
