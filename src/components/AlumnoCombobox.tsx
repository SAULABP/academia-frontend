import { useState } from "react";
import type { Alumno } from "@/types/alumno";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Props {
  alumnos: Alumno[];
  valorSeleccionado: string; // "TODOS" o el id como string
  onSeleccionar: (valor: string) => void;
}

export default function AlumnoCombobox({
  alumnos,
  valorSeleccionado,
  onSeleccionar,
}: Props) {
  const [abierto, setAbierto] = useState(false);

  const alumnoActual = alumnos.find(
    (a) => String(a.id) === valorSeleccionado
  );

  const textoBoton =
    valorSeleccionado === "TODOS"
      ? "Todos los alumnos"
      : alumnoActual
      ? `${alumnoActual.nombres} ${alumnoActual.apellidos}`
      : "Selecciona un alumno";

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-72 justify-between font-normal"
        >
          {textoBoton}
          <ChevronsUpDown className="opacity-50" size={16} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0">
        <Command>
          <CommandInput placeholder="Buscar alumno..." />
          <CommandList>
            <CommandEmpty>No se encontró ningún alumno.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="Todos los alumnos"
                onSelect={() => {
                  onSeleccionar("TODOS");
                  setAbierto(false);
                }}
              >
                <Check
                  className={
                    valorSeleccionado === "TODOS" ? "opacity-100" : "opacity-0"
                  }
                  size={16}
                />
                Todos los alumnos
              </CommandItem>
              {alumnos.map((a) => (
                <CommandItem
                  key={a.id}
                  value={`${a.nombres} ${a.apellidos} ${a.dni}`}
                  onSelect={() => {
                    onSeleccionar(String(a.id));
                    setAbierto(false);
                  }}
                >
                  <Check
                    className={
                      valorSeleccionado === String(a.id)
                        ? "opacity-100"
                        : "opacity-0"
                    }
                    size={16}
                  />
                  {a.nombres} {a.apellidos}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}