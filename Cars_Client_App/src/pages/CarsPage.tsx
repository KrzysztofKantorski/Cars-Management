import { deleteCar, getCarFeatures, getCars } from "../services/carService";
import Card from "../components/Card";
import Loading from "../components/Loading";
import ApiError from "../components/ApiError";
import {useCarUiStore} from "../store/useCarUiStore";
import SearchBar from "../components/CarFilters";
import { useAuthStore } from "../store/useAuthStore";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../queries/queryKeys";
import { useSearchParams } from "react-router";
import type { CarQuery } from "../models/CarQuery";
import CarFilters from "../components/CarFilters";
import CarsPagination from "../components/CarsPagination";




function setOrDelete(params: URLSearchParams, key: string, value: string) {
    if (value)
    {
        params.set(key, value);
    }

    else 
    {
        params.delete(key);
    }
}


const EMPTY_FAVORITES: string[] = [];

function CarsPage() {

    const [
        searchParams,
        setSearchParams,
    ] = useSearchParams();


    //Get query params from URL
    const query: CarQuery = {
        search: searchParams.get("search") ?? "",
        fuelType: searchParams.get("fuelType") ?? "",
        bodyType: searchParams.get("bodyType") ?? "",
        featureIds: searchParams.getAll("featureIds"),
        sortBy: searchParams.get("sortBy") ?? "brand",
        sortDirection: searchParams.get("sortDirection") ?? "asc",
        pageNumber: Number( searchParams.get("pageNumber") ?? 1),
        pageSize: Number(searchParams.get("pageSize") ?? 10),
    };

    const queryClient = useQueryClient();

    //Get cars
    const {
        data,
        isPending,
        isError,
        error,
        } = useQuery({
        queryKey: queryKeys.cars(query),
        queryFn: ({ signal }) => getCars(query, signal),
        placeholderData: keepPreviousData,
    });


    //Get features
    const {
        data: features = [],
    } = useQuery({
    queryKey: queryKeys.features,
    queryFn: ({ signal }) => getCarFeatures(signal),
    });



    const cars = data?.items ?? [];

    const totalPages = data?.totalPages ?? 1;

    //Global state for favorite cars
    const showFavoritesOnly = useCarUiStore((state)=> state.showFavoritesOnly);

    //User context
    const user =useAuthStore((state) => state.user);
    const isAdmin = user?.roles?.includes("Admin") ?? false;

    const favoriteCarIdsByUser =useCarUiStore((state) => state.favoriteCarIdsByUser);
    const favoriteCarIds= user ? (favoriteCarIdsByUser[user.id] ?? EMPTY_FAVORITES) : EMPTY_FAVORITES;

    //Remove car from global state
    const removeFavorite = useCarUiStore(
        (state) => state.removeCarFromAllFavorites
    );

    //Filter cars based on favorites
    const visibleCars = showFavoritesOnly ? cars.filter((car) => 
        favoriteCarIds.includes(car.id)) : cars;



    function UpdateQueryParams(changes: Partial<CarQuery>) {
        const next = new URLSearchParams(searchParams);
        const updated = {...query, ...changes};
        setOrDelete(next, "search", updated.search);
        setOrDelete(next, "fuelType", updated.fuelType);
        setOrDelete(next, "bodyType", updated.bodyType);
        setOrDelete(next, "sortBy", updated.sortBy);
        setOrDelete(next, "sortDirection", updated.sortDirection);
        next.set("pageNumber", String(updated.pageNumber));
        next.set("pageSize", String(updated.pageSize));
        next.delete("featureIds");

        for (const featureId of updated.featureIds) 
        {
            next.append("featureIds", featureId);
        }
        
        setSearchParams(next);

    }


    function resetFilters() {
        setSearchParams(new URLSearchParams());
    }



    //Delete car
    const deleteMutation = useMutation({

        //Call api delete function
        mutationFn: deleteCar,
        onSuccess: (_data, deletedCarId) => {

            //Remove car from user favorites
            if (user) {
                removeFavorite(deletedCarId);
            }

            //Refresh car list
            queryClient.invalidateQueries({
                queryKey: ["cars"],
            });
        }

    })



    //Toggle features   
    function toggleFeatureFilter(featureId: string) 
    {
        const selected = query.featureIds.includes(featureId);
        const nextFeatureIds = selected ? query.featureIds.filter(
            (id) => id !== featureId) : [...query.featureIds, featureId];

        UpdateQueryParams({featureIds: nextFeatureIds, pageNumber: 1});
    }

    function handleDelete(id: string) {

        const confirmed = window.confirm("Confirm if you want to delete this car",);
        
        if (!confirmed) {
            return;
        }

        //Call mutation
        deleteMutation.mutate(id);
    }

    
    if (isPending) 
    {
        return <Loading/>;
    }

    if (isError) 
    {
        return <ApiError message={error.message}/>;
    }

    



    return (
        <>
        <div className="flex items-center justify-start w-[70%] ml-[15%] mt-[5rem] pb-[5rem] min-h-[100vh] flex-col gap-[1rem]">
            {deleteMutation.isError && (
                    <ApiError message={deleteMutation.error.message}/>
                )}


                <CarFilters
                    query={query}
                    features={features}
                    onQueryChange={UpdateQueryParams}
                    onToggleFeature={toggleFeatureFilter}
                    onReset={resetFilters}
                >
                </CarFilters>   

                <p className="text-sm text-muted-foreground">
                    Showing {visibleCars.length} of {cars.length} cars
                </p> 
            <div className="flex flex-wrap items-center justify-center gap-[2rem]">
                

                {visibleCars.length === 0 ? 
                (
                    <p className="text-muted-foreground">No cars match your filters.</p>
                ) 
                : 
                (
                    <div className="flex flex-wrap items-center justify-center gap-[2rem] w-full">
                    {visibleCars.map((car) => (
                        <Card
                        key={car.id}
                        car={car}
                        onRemove={isAdmin ? handleDelete : undefined}
                        />
                    ))}
                    </div>
                )}
            </div>

            <CarsPagination
                pageNumber={query.pageNumber}
                pageSize={query.pageSize}
                totalPages={totalPages}
                onPageChange={(page) => UpdateQueryParams({ pageNumber: page })}
                onPageSizeChange={(size) =>
                UpdateQueryParams({ pageSize: size, pageNumber: 1 })
                }
            />
        </div>  
            
        </>
    )
}

export default CarsPage