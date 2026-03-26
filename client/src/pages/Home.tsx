import React from "react";
import FormList from "./FormList";
import { useGetFormsQuery } from "../services/formsApi";

const Home: React.FC = () => {
  const { data, isLoading, isError } = useGetFormsQuery();

  if (isLoading) return <p>Loading forms...</p>;
  if (isError || !data) return <p>Error loading forms.</p>;

  return <FormList forms={data} />;
};

export default Home;