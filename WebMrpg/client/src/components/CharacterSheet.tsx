import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Dices, Zap } from "lucide-react";

interface CharacterField {
  id: string;
  label: string;
  value: string | number;
  type: "text" | "number" | "textarea";
  editable: boolean;
}

interface CharacterSection {
  id: string;
  title: string;
  fields: CharacterField[];
}

interface Macro {
  id: string;
  name: string;
  formula: string;
  type: "public" | "private";
}

interface Character {
  id: string;
  name: string;
  type: "pc" | "npc" | "knowledge";
  sections: CharacterSection[];
  macros: Macro[];
}

interface CharacterSheetProps {
  character: Character | null;
  onFieldChange?: (sectionId: string, fieldId: string, value: string | number) => void;
  onMacroExecute?: (macroId: string) => void;
}

export default function CharacterSheet({
  character,
  onFieldChange,
  onMacroExecute,
}: CharacterSheetProps) {
  if (!character) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground p-8 text-center">
        <p>Select a character to view their sheet</p>
      </div>
    );
  }

  const getTypeLabel = () => {
    switch (character.type) {
      case "pc":
        return "Player Character";
      case "npc":
        return "NPC";
      case "knowledge":
        return "Knowledge Base";
    }
  };

  return (
    <div className="flex flex-col h-full bg-card border-l border-card-border">
      <div className="p-4 border-b border-card-border">
        <h2 className="text-xl font-semibold mb-1">{character.name}</h2>
        <Badge variant="secondary" className="text-xs">
          {getTypeLabel()}
        </Badge>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {character.macros.length > 0 && (
            <div>
              <Label className="text-sm font-medium uppercase tracking-wide mb-2 block">
                Macros
              </Label>
              <div className="flex flex-wrap gap-2">
                {character.macros.map((macro) => (
                  <Button
                    key={macro.id}
                    size="sm"
                    variant="outline"
                    onClick={() => onMacroExecute?.(macro.id)}
                    className="gap-2"
                    data-testid={`macro-${macro.id}`}
                  >
                    <Dices className="h-3 w-3" />
                    {macro.name}
                  </Button>
                ))}
              </div>
              <Separator className="mt-4" />
            </div>
          )}

          <Accordion type="multiple" defaultValue={character.sections.map(s => s.id)}>
            {character.sections.map((section) => (
              <AccordionItem key={section.id} value={section.id}>
                <AccordionTrigger className="text-base font-medium">
                  {section.title}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    {section.fields.map((field) => (
                      <div
                        key={field.id}
                        className={field.type === "textarea" ? "col-span-2" : ""}
                      >
                        <Label htmlFor={`${section.id}-${field.id}`} className="text-sm">
                          {field.label}
                        </Label>
                        {field.type === "textarea" ? (
                          <Textarea
                            id={`${section.id}-${field.id}`}
                            value={field.value}
                            onChange={(e) =>
                              onFieldChange?.(section.id, field.id, e.target.value)
                            }
                            disabled={!field.editable}
                            className="mt-1"
                            rows={3}
                            data-testid={`field-${section.id}-${field.id}`}
                          />
                        ) : (
                          <Input
                            id={`${section.id}-${field.id}`}
                            type={field.type}
                            value={field.value}
                            onChange={(e) =>
                              onFieldChange?.(
                                section.id,
                                field.id,
                                field.type === "number"
                                  ? Number(e.target.value)
                                  : e.target.value
                              )
                            }
                            disabled={!field.editable}
                            className="mt-1"
                            data-testid={`field-${section.id}-${field.id}`}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ScrollArea>
    </div>
  );
}
