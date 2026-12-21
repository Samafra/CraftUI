# Campos especializados (D.1)

Los tres campos utilizan el contrato [de formularios](FORMS.md), los temas y las etiquetas accesibles de CraftUI. Se importan de `@craftui/react` y son controlados: el consumidor actualiza el estado desde onChange.

## CraftCurrencyField

Extiende el comportamiento de CraftNumberField con formato monetario dependiente de la configuración regional de CraftProvider. Sigue recibiendo y emitiendo `number | null` (importe en unidades monetarias principales; null es vacío). No convierte importes entre monedas ni incorpora tipos de cambio.

```tsx
const [amount, setAmount] = useState<number | null>(1234.56);

<CraftCurrencyField label="Importe" name="amount"
  currency="EUR" value={amount} onChange={setAmount}
  min={0} max={10000} required/>
```

| Propiedad | Comportamiento |
|---|---|
| currency | Código ISO 4217 válido, EUR por defecto |
| currencyDisplay | symbol (por defecto), narrowSymbol o code |
| fractionDigits | Precisión opcional compatible con Intl; por defecto la de la moneda |
| useGrouping | Agrupación de miles, true por defecto |
| min, max | Límites de importe, opcionales |
| step | Incremento positivo; por defecto una unidad de la precisión de moneda (0,01 EUR, 1 JPY, 0,001 KWD) |
| hideSteppers | Oculta los botones (true por defecto); false para mostrarlos |
| commitBehavior | snap (ajusta límites/paso) o validate (conserva valores fuera de límites/paso y permite validar) |

El valor introducido se confirma al salir del campo o mediante incremento/decremento, igual que NumberField. Con el locale es-ES, 1234.56 EUR se muestra como 1.234,56 €; el callback recibe 1234.56. FormData usa la representación numérica sin formato de presentación. Para enviar moneda e importe conjuntamente hay que enviar el código por separado. Los números JavaScript no garantizan aritmética decimal exacta: usa un modelo monetario apropiado en la lógica de negocio.

## CraftPasswordField

Campo de texto con entrada enmascarada por defecto y botón accesible para alternar su visibilidad. El botón no envía el formulario ni cambia el valor. Al deshabilitar el control o cambiar a solo lectura, se oculta la contraseña y se desactiva el botón; al volver a habilitarlo sigue oculta.

```tsx
const [password, setPassword] = useState("");

<CraftPasswordField label="Contraseña" name="password"
  value={password} onChange={setPassword} minLength={8}
  autoComplete="new-password" required/>
```

Admite las propiedades comunes, minLength, maxLength, pattern, placeholder y autoComplete (current-password por defecto; new-password para una nueva clave). Personaliza las etiquetas del botón con showLabel y hideLabel. Los iconos son eye y eye-off del catálogo público. La visibilidad es un estado visual interno, no una protección criptográfica: no guarda, cifra, valida fortaleza, registra ni autentica contraseñas. El consumidor debe gestionar datos sensibles y nunca registrarlos innecesariamente. El catálogo utiliza solo valores ficticios y no los muestra en resúmenes ni los transmite.

## CraftSearchField

Entrada de búsqueda con icono, limpieza integrada y callback de búsqueda opcional. Al pulsar Escape en una entrada no vacía, o el botón de limpiar, emite el valor vacío mediante onChange y, si está definido, onClear. El botón se omite si no hay texto; cuando se pulsa conserva el foco del campo. Los campos deshabilitados o de solo lectura bloquean la limpieza.

```tsx
const [query, setQuery] = useState("");

<CraftSearchField label="Buscar clientes" name="query"
  value={query} onChange={setQuery}
  onSearch={text => runSearch(text)}
  onClear={() => resetResults()}
/>
```

onSearch se ejecuta al pulsar Enter; si se proporciona, sustituye el envío nativo del formulario desde ese campo. Si no se proporciona, Enter puede enviar el formulario que lo contiene. Las validaciones específicas de una búsqueda (incluidas las consultas que se envían con onSearch) son responsabilidad del consumidor. clearLabel permite cambiar la etiqueta accesible del botón. No implementa peticiones asíncronas, debounce, sugerencias, índices ni paginación; la aplicación decide cómo filtrar, cuándo llamar al servicio y cómo tratar los resultados.

El catálogo aplica un filtro local sencillo y permite confirmar con Enter. Se mantiene la distinción entre los controles de entrada y la lógica de negocio.
