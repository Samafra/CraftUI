# Feedback y estados visuales (E.4)

Usa los exports de `@craftui/react` y los estilos de tema y componentes descritos en [CONSUMER.md](CONSUMER.md).

## Avisos y etiquetas

```tsx
import {CraftAlert, CraftBadge} from "@craftui/react";

<CraftAlert title="Guardado" tone="success">Se han actualizado los datos.</CraftAlert>
<CraftBadge tone="warning" icon="warning">Pendiente</CraftBadge>
```

CraftAlert recibe title obligatorio, children opcional (contenido), tone (neutral, info, success, warning o error; por defecto info), icon opcional, announce ("off", "polite", "assertive"; off por defecto), onDismiss y dismissLabel opcionales. Si se proporciona onDismiss aparece un botón que solicita el cierre; el consumidor desmonta el aviso. Usa announce polite para mensajes dinámicos ordinarios, assertive solo si es urgente. Un aviso estático no necesita región viva. La lectura efectiva por cada lector de pantalla puede variar, especialmente si se monta un aviso dinámico ya poblado.

CraftBadge recibe children, tone (por defecto neutral) e icon opcional. Es informativo, no un botón ni filtro. Los estados deben llevar texto como «Activo», «Pendiente» o «Error»; el significado no depende solo del color.

## Notificaciones

```tsx
import {useRef, useState} from "react";
import {CraftButton, CraftToast} from "@craftui/react";
import type {CraftToastItem} from "@craftui/react";

export function Notifications() {
  const [items,setItems] = useState<CraftToastItem[]>([]);
  const seq = useRef(0);
  return <>
    <CraftButton onPress={() => {
      const item:CraftToastItem = {id:String(++seq.current),title:"Guardado",tone:"success"};
      setItems(current => [...current,item]);
    }}>Guardar</CraftButton>
    <CraftToast items={items} onDismiss={id => setItems(current => current.filter(item => item.id !== id))}/>
  </>;
}
```

El id se calcula antes del actualizador de estado para que este siga siendo puro en StrictMode.

CraftToast es una región de notificaciones, no una notificación individual. Mantén una instancia montada incluso cuando no hay items, para que las regiones vivas estén disponibles antes de añadir mensajes. Las notificaciones no abren diálogos ni toman el foco al aparecer.

| Propiedad | Tipo | Descripción |
|---|---|---|
| items | readonly CraftToastItem[] | Colección controlada, ids únicos. |
| onDismiss | (id:string) => void | Solicitud de retirada, manual o temporizada; elimina el item del estado. |
| label | string opcional | Nombre del landmark (Notificaciones por defecto). |
| dismissLabel | string opcional | Texto accesible de cierre, seguido del título. |
| position | top-start, top-end, bottom-start o bottom-end | bottom-end por defecto. Posición lógica según dirección del texto. |

Cada CraftToastItem requiere id y title; admite description, tone, announce (polite por defecto, assertive u off) y durationMs. Los nuevos ids se anuncian al entrar; actualizar el mismo id no genera un nuevo anuncio. Sin duración positiva finita, la notificación permanece hasta el cierre explícito. Una duración positiva inferior a 5000 ms se eleva a 5000 ms y se pausa mientras el puntero o el foco está en la notificación, o el documento está oculto. Los avisos temporizados deben ser no esenciales y no la única forma de conocer una información necesaria. No se hacen peticiones de red ni acciones automáticas de negocio. Es el consumidor quien limita la cola si lo necesita y decide prioridades o duplicados.

Al cerrar desde el teclado, si el consumidor retira la notificación, se intenta conservar la navegación del foco en otro cierre o volver al elemento anterior si sigue disponible. El consumidor debe gestionar foco alternativo si el elemento anterior ha desaparecido. La región está por debajo de las capas modales; no es un diálogo ni bloquea el contenido de la página.

## Carga

```tsx
import {CraftSpinner, CraftProgress, CraftSkeleton} from "@craftui/react";

<CraftSpinner label="Cargando registros"/>
<CraftProgress label="Descarga" value={35}/>
<CraftProgress label="Preparando resultados"/>
<div aria-busy="true">
  <CraftSpinner label="Cargando ficha" showLabel={false}/>
  <CraftSkeleton lines={3}/>
</div>
```

- CraftSpinner: label obligatorio, size small/medium/large (medium por defecto), showLabel boolean (true por defecto; si false conserva texto para lectores). Usa role=status.
- CraftProgress: label obligatorio, value opcional, min/max por defecto 0/100, showValue por defecto true. El valor se limita al intervalo; rangos inválidos se sustituyen por 0–100; un valor ausente o no finito es indeterminado. React Aria representa el valor accesible y su formato. Este componente no calcula porcentajes de peticiones ni actualiza valores.
- CraftSkeleton: shape text/block/circle (text por defecto), width y height como número en píxeles o longitud CSS, lines (1 a 20 para text), animated (true por defecto). Es decorativo y tiene aria-hidden. El consumidor marca la región con aria-busy e incluye un estado de carga accesible fuera de cualquier región cuyo aria-busy retrase los anuncios. En circle width define el diámetro (si falta, height actúa como diámetro).

Las animaciones respetan prefers-reduced-motion; se conservan los estados estáticos y los textos.

## Estado vacío

```tsx
import {CraftEmptyState, CraftButton} from "@craftui/react";

<CraftEmptyState title="No hay clientes" description="Crea el primer registro."
  action={<CraftButton onPress={createClient}>Crear cliente</CraftButton>}/>
```

CraftEmptyState requiere title; description, icon (layers por defecto) y action (ReactNode) son opcionales. La acción pertenece a la aplicación. Puede representar una búsqueda sin resultados, una lista vacía o un estado inicial. No sustituye a la representación de errores ni a la carga.

Todos estos componentes admiten id y className. Los ejemplos de catálogo son locales, no realizan llamadas a servicios. G.2 localiza los textos internos ([internacionalización](I18N.md)); CraftScript y la certificación Safari/VoiceOver siguen pendientes.
