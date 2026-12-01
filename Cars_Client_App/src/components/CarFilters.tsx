import { Input } from "./ui/input";
import { FieldLabel } from "./ui/field";
import { Checkbox } from "./ui/checkbox";
import { useCarUiStore } from "../store/useCarUiStore";
import type { CarQuery } from "../models/CarQuery";
import type { Feature } from "../models/Feature";
import { Button } from "./ui/button";


interface CarsFiltersProps {
  query: CarQuery;
  features: Feature[];
  onQueryChange: (changes: Partial<CarQuery>) => void;
  onToggleFeature: (featureId: string) => void;
  onReset: () => void;
}


export default function CarFilters({query, features, onQueryChange, onToggleFeature, onReset}: CarsFiltersProps)
{
    const showFavoritesOnly = useCarUiStore((state) => state.showFavoritesOnly);
    const setShowFavoritesOnly = useCarUiStore(
        (state) => state.setShowFavoritesOnly
    );
    return(
        <>
        <div className="w-full bg-card border border-border rounded-lg p-4 space-y-4">

            <div className="flex flex-wrap items-start justify-start gap-4">

                <Input
                    className="bg-accent max-w-sm text-md"
                    type="search"
                    placeholder="Search by brand or model..."
                    value={query.search}
                    onChange={(e) =>
                        onQueryChange({ search: e.target.value, pageNumber: 1 })
                    }
                />

                <div className="flex items-center gap-4">

                    <div className="flex items-center gap-2">

                        <Checkbox
                            id="favorites-only"
                            checked={showFavoritesOnly}
                            onCheckedChange={(checked) => setShowFavoritesOnly(!!checked)}
                        />
                        <FieldLabel htmlFor="favorites-only" className="cursor-pointer">
                            Favorites only
                        </FieldLabel>

                    </div>

                    <Button type="button" variant="ghost" size="sm" onClick={onReset}>
                        Reset filters
                    </Button>
                </div>
            </div>




        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                value={query.fuelType}
                onChange={(e) =>
                    onQueryChange({ fuelType: e.target.value, pageNumber: 1 })
                }
            >
                <option value="">All fuel types</option>
                <option value="0">Petrol</option>
                <option value="1">Diesel</option>
                <option value="2">Hybrid</option>
                <option value="3">Electric</option>
                <option value="4">LPG</option>
            </select>

            <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                value={query.bodyType}
                onChange={(e) =>
                    onQueryChange({ bodyType: e.target.value, pageNumber: 1 })
                }
            >
                <option value="">All body types</option>
                <option value="0">Hatchback</option>
                <option value="1">Sedan</option>
                <option value="2">Kombi</option>
                <option value="3">SUV</option>
                <option value="4">Roadster</option>
            </select>



            <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                value={query.sortBy}
                onChange={(e) =>
                    onQueryChange({ sortBy: e.target.value, pageNumber: 1 })
                }
            >
                <option value="brand">Sort by: Brand</option>
                <option value="model">Sort by: Model</option>
                <option value="productionDate">Sort by: Production date</option>
                <option value="engineCapacity">Sort by: Engine capacity</option>
                <option value="averageFuelConsumption">Sort by: Fuel consumption</option>
            </select>


            <select
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                value={query.sortDirection}
                onChange={(e) =>
                    onQueryChange({ sortDirection: e.target.value, pageNumber: 1 })
                }
            >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
            </select>
        </div>

        {features.length > 0 && (
        <div className="pt-2">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            Features:
          </p>
          <div className="flex flex-wrap gap-2">
            {features.map((feature) => {
              const isSelected = query.featureIds.includes(feature.id);
              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => onToggleFeature(feature.id)}
                  className={`px-2.5 py-1 text-xs border cursor-pointer ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground border-border hover:bg-accent"
                  }`}
                >
                  {feature.name}
                </button>
              );
            })}
          </div>
        </div>
      )}


           
    </div>
           
    </>
    )
}
