import { useEffect, useRef, useState } from "react"
import { useField } from "formik"
import { Placeholder } from "@tiptap/extensions"
import { DOMParser } from "@tiptap/pm/model"
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { Bold, Heading, Italic, Link2, List, ListOrdered, Redo2, Undo2, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { plainToHtml, richHtml } from "@/lib/sanitize"
import { cn } from "@/lib/utils"
import FieldShell, { useFieldError } from "./FieldShell"

const TOOL =
  "grid h-9 w-9 shrink-0 place-items-center rounded text-admin-muted transition-colors duration-150 hover:bg-admin-row hover:text-admin-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-admin-accent/20 aria-pressed:text-admin-accent-text md:h-8 md:w-8 [&>svg]:h-4 [&>svg]:w-4"

type ToolProps = { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick: () => void }

function Tool({ icon: Icon, label, active, disabled, onClick }: ToolProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Sin esto el texto pierde la selección antes de recibir el formato.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={TOOL}
    >
      <Icon />
    </button>
  )
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-admin-border" />

/** Acepta «tiktok.com/@equipo» y le pone el https. */
const toUrl = (text: string) => {
  const value = text.trim()
  if (!value) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`)
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url.href : null
  } catch {
    return null
  }
}

function LinkTool({ editor, active }: { editor: Editor; active: boolean }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")
  const [invalid, setInvalid] = useState(false)

  const change = (next: boolean) => {
    if (next) {
      setValue(editor.getAttributes("link").href ?? "")
      setInvalid(false)
    }
    setOpen(next)
  }

  const apply = () => {
    const href = toUrl(value)
    if (!href) return setInvalid(true)
    const chain = editor.chain().focus()
    if (editor.state.selection.empty && !active) {
      chain.insertContent({ type: "text", text: value.trim(), marks: [{ type: "link", attrs: { href } }] }).run()
    } else {
      chain.extendMarkRange("link").setLink({ href }).run()
    }
    setOpen(false)
  }

  const remove = () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger type="button" title="Enlace" aria-label="Enlace" aria-pressed={active} className={TOOL}>
        <Link2 />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-80 space-y-3"
        // El foco vuelve al texto, no al botón.
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          editor.commands.focus()
        }}
      >
        <Input
          aria-label="Dirección del enlace"
          aria-invalid={invalid}
          inputMode="url"
          placeholder="https://www.tiktok.com/@equipo"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setInvalid(false)
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return
            // Enter aquí pone el enlace; no debe guardar el torneo.
            event.preventDefault()
            apply()
          }}
        />
        {invalid && (
          <p role="alert" className="text-[13px] leading-5 text-admin-danger">
            Escribe una dirección web completa
          </p>
        )}
        <div className="flex justify-end gap-2">
          {active && (
            <Button type="button" variant="outline" size="sm" onClick={remove}>
              Quitar enlace
            </Button>
          )}
          <Button type="button" size="sm" onClick={apply}>
            Poner enlace
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function Toolbar({ editor, label }: { editor: Editor; label: string }) {
  const is = useEditorState({
    editor,
    selector: ({ editor }) => ({
      heading: editor.isActive("heading"),
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      bullets: editor.isActive("bulletList"),
      numbers: editor.isActive("orderedList"),
      link: editor.isActive("link"),
      undo: editor.can().undo(),
      redo: editor.can().redo(),
    }),
  })
  const run = () => editor.chain().focus()

  return (
    <div
      role="toolbar"
      aria-label={`Formato de ${label.toLowerCase()}`}
      // Se queda a la vista en textos largos. El margen compensa el relleno de la página.
      className="sticky -top-4 z-10 flex flex-wrap items-center gap-0.5 rounded-t-md border-b border-admin-border bg-admin-raised p-1 md:-top-6"
    >
      <Tool icon={Heading} label="Título" active={is.heading} onClick={() => run().toggleHeading({ level: 3 }).run()} />
      <Tool icon={Bold} label="Negrita" active={is.bold} onClick={() => run().toggleBold().run()} />
      <Tool icon={Italic} label="Cursiva" active={is.italic} onClick={() => run().toggleItalic().run()} />
      <Divider />
      <Tool icon={List} label="Lista con puntos" active={is.bullets} onClick={() => run().toggleBulletList().run()} />
      <Tool icon={ListOrdered} label="Lista numerada" active={is.numbers} onClick={() => run().toggleOrderedList().run()} />
      <LinkTool editor={editor} active={is.link} />
      <Divider />
      <Tool icon={Undo2} label="Deshacer" disabled={!is.undo} onClick={() => run().undo().run()} />
      <Tool icon={Redo2} label="Rehacer" disabled={!is.redo} onClick={() => run().redo().run()} />
    </div>
  )
}

type Props = {
  label: string
  name: string
  placeholder?: string
  required?: boolean
  hint?: string
}

/** Texto con formato. Guarda HTML; quien lo muestre tiene que pasarlo por `richHtml`. */
function RichTextField({ label, name, placeholder, required, hint }: Props) {
  const [{ value }, , { setValue, setTouched }] = useField<string>(name)
  const error = useFieldError(name)
  /** Último valor que salió del editor: si el del formulario es otro, lo cambiaron desde fuera. */
  const own = useRef(value)
  /** Lo que se cargó y cómo lo escribe el editor, para que volver al texto original no cuente como cambio. */
  const loaded = useRef({ value, html: "" })

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: richHtml(value),
    shouldRerenderOnTransaction: false,
    onCreate: ({ editor }) => {
      loaded.current = { value: own.current, html: editor.getHTML() }
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      const next = !editor.getText().trim() ? "" : html === loaded.current.html ? loaded.current.value : html
      own.current = next
      void setValue(next)
    },
    onBlur: () => void setTouched(true),
    editorProps: {
      attributes: {
        id: name,
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": `${name}-label`,
        "aria-invalid": String(!!error),
        "aria-required": String(!!required),
        ...(error && { "aria-describedby": `${name}-error` }),
        class: "texto-rico min-h-[26rem] px-3 py-3 text-base leading-6 text-admin-text outline-none md:text-sm md:leading-6",
      },
      // Hay un solo tamaño de título: los de una página pegada pasan a ese.
      transformPastedHTML: (html) => html.replace(/<(\/?)h[1-6]\b/gi, "<$1h3"),
      // De fábrica junta las líneas vacías y un texto de WhatsApp pierde su forma.
      clipboardTextParser: (text, $context, _plain, view) => {
        const dom = document.createElement("div")
        dom.innerHTML = plainToHtml(text)
        return DOMParser.fromSchema(view.state.schema).parseSlice(dom, { preserveWhitespace: true, context: $context })
      },
    },
  })

  // «Descartar» devuelve el valor guardado al formulario y el editor tiene que seguirlo.
  useEffect(() => {
    if (!editor || value === own.current) return
    own.current = value
    editor.commands.setContent(richHtml(value), { emitUpdate: false })
    loaded.current = { value, html: editor.getHTML() }
  }, [editor, value])

  return (
    <FieldShell name={name} label={label} required={required} hint={hint}>
      <div
        className={cn(
          "rounded-md border border-admin-border-strong bg-admin-input transition-colors duration-150 hover:border-admin-muted/60 focus-within:border-admin-accent focus-within:ring-2 focus-within:ring-admin-accent/40",
          error && "border-admin-danger"
        )}
      >
        {editor && <Toolbar editor={editor} label={label} />}
        <EditorContent editor={editor} />
      </div>
    </FieldShell>
  )
}

export default RichTextField
