import { useState } from "react";
import SearchBar from "../components/SearchBar";
import { useSearchParams } from "react-router";
export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams({ query: "" });
  return (
    <div className="min-h-screen flex justify-center">
      <SearchBar
        searchParams={searchParams}
        setSearchParams={setSearchParams}
      />
    </div>
  );
}
