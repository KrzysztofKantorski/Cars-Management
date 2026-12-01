import { Pagination, PaginationContent, PaginationPrevious, PaginationItem, PaginationLink, PaginationNext } from "./ui/pagination";

interface CarsPaginationProps {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}


export default function CarsPagination(
    {
        pageNumber,
        pageSize,
        totalPages,
        onPageChange,
        onPageSizeChange
    }: CarsPaginationProps
){
    const safeTotalPages = Math.max(1, totalPages);
    const pages = Array.from({ length: safeTotalPages }, (_, i) => i + 1);

    return(
        <div className="w-full flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Per page:</span>
                <select
                    className="h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground"
                    value={pageSize}
                    onChange={(e) => onPageSizeChange(Number(e.target.value))}
                >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                </select>
            </div>

            <Pagination className="w-auto mx-0">
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                if (pageNumber > 1) onPageChange(pageNumber - 1);
                            }}
                            className={
                                pageNumber <= 1 ? "pointer-events-none opacity-50" : ""
                            }
                        />
                    </PaginationItem>

                    {pages.map((page) => (
                        <PaginationItem key={page}>
                        <PaginationLink
                            href="#"
                            className="flex items-center gap-2"
                            isActive={page === pageNumber}
                            onClick={(e) => {
                            e.preventDefault();
                            onPageChange(page);
                            }}
                            
                        >
                            {page}
                        </PaginationLink>
                        </PaginationItem>
                    ))}

                    <PaginationItem>
                        <PaginationNext
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                if (pageNumber < safeTotalPages) onPageChange(pageNumber + 1);
                            }}
                            className={
                                pageNumber >= safeTotalPages
                                ? "pointer-events-none opacity-50"
                                : ""
                            }
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    )
    
}