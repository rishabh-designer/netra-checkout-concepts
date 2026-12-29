import React, { useContext, useEffect, useState } from "react";

import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import { getCompanyListFromProbe } from "@/services/probeService";
import StateContext from "@/StateContext";

export const getWritableCompanies = (companies = []) =>
  companies.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

export default function BusinessNameDropDown({ companyValue, setCompanyValue }) {
  const { currentClient } = useContext(StateContext);
  const [companyOptions, setCompanyOptions] = useState([]);

  let userCompany = currentClient?.companies?.length
    ? getWritableCompanies(currentClient?.companies)?.map((item, index, array) => ({
        name: item.companyName,
        value: item.id,
        data: item,
        type: "user",
        isFirst: index === 0,
        isLast: index === array.length - 1,
      }))
    : [];

  useEffect(() => {
    const writableCompanies = getWritableCompanies(currentClient?.companies);
    const lastUsedValue = writableCompanies[0];

    setCompanyOptions([]);

    if (lastUsedValue) {
      setCompanyValue({
        name: lastUsedValue.companyName,
        value: lastUsedValue.id,
      });
    } else {
      setCompanyValue(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentClient?.companies]);

  const handleCompanySearch = (query) => {
    console.log({query})
    return new Promise(async (resolve, reject) => {
      if (query?.trim().length >= 4) {
        try {
          const companyList = await getCompanyListFromProbe(query);
          if (companyList && Array.isArray(companyList)) {
            const updatedOptions = companyList.map((item) => ({
              name: item.legal_name || "Unknown Company",
              value: item.cin_or_llp || "Unknown Value",
              data: item,
              type: "probe",
            }));

            let filterUserCompany = userCompany
              .filter((item) =>
                item.name.toLowerCase()?.startsWith(query.toLowerCase())
              )
              .map((item, index, array) => ({
                ...item,
                isFirst: index === 0,
                isLast: index === array.length - 1,
              }));

            let updatedOptionsFilter = updatedOptions.filter(
              (item) =>
                !filterUserCompany.some((subitem) => subitem.name === item.name)
            );

            const grouped = [];

            if (filterUserCompany.length > 0) {
              grouped.push({
                name: "Existing Companies",
                type: "group",
                items: filterUserCompany,
              });
            }

            if (updatedOptionsFilter.length > 0) {
              grouped.push({
                name: "Probe Companies",
                type: "group",
                items: [{ name: query, value: "0" }, ...updatedOptionsFilter],
              });
            }

            if (
              updatedOptionsFilter.length === 0 &&
              filterUserCompany.length == 0
            ) {
              grouped.push({
                name: "Existing Companies",
                type: "group",
                items: [
                  {
                    name: query,
                    value: "0",
                    data: { name: query, value: "0" },
                    type: "probe",
                  },
                ],
              });
            }
            setCompanyOptions(grouped);
            resolve(grouped);
          } else {
            console.error(
              "Invalid response format from getCompanyListFromProbe"
            );
            resolve([]);
          }
        } catch (error) {
          console.error("Error fetching company list:", error);
          reject(error);
        }
      } else {
        const existingOptions = companyOptions.length ? companyOptions : userCompany;

        resolve(existingOptions);
      }
    });
  };

  return (
    <SelectDropdown
      id="user-company-drop-down"
      label="Company Name"
      options={companyOptions}
      name="POCCompany"
      placeholder="Search by keyword"
      onChange={(value, option) => {
        setCompanyValue(option);
      }}
      search
      getOptions={handleCompanySearch}
      debounce={500}
      value={companyValue}
      required
      tooltip="Your official company name as per registration documents."
      customClass="mb-4"
    />
  );
}
