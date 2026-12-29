import StateContext from "@/StateContext";
import React, { useState, useEffect, useContext } from "react";
import DropdownTreeSelect from "react-dropdown-tree-select";
import "react-dropdown-tree-select/dist/styles.css";

const FilterCheckboxDropdown = ({ handleProductChangeFilter }) => {
  const { productGroups } = useContext(StateContext);

  const prepareData = (data) => {
    var cloned = [
      {
        name: "Select All",
        id: "selectAll",
        className: "select-all",
      },
      ...data,
    ];

    const dataWithExpanded = cloned.map((node) => ({
      ...node,
      label: node.name,
      value: node.id,
      expanded: true,
      children:
        node?.products?.map((item) => ({
          label: item.shortName,
          value: item.id,
        })) || [],
    }));
    return dataWithExpanded;
  };

  const [treeData, setTreeData] = useState(prepareData(productGroups));

  useEffect(() => {
    setTreeData(prepareData(productGroups));
  }, [productGroups]);

  const toggleAll = (checked) => {
    const updatedData = treeData.map((node, index) =>
      index === 0
        ? node
        : {
            ...node,
            checked,
            children: node.children.map((item) => ({
              ...item,
              checked: checked,
            })),
          }
    );
    setTreeData(updatedData);
  };

  const handleChange = (currentNode, selectedNodes) => {
    handleProductChangeFilter(currentNode, selectedNodes);
    if (currentNode.value === "selectAll") {
      toggleAll(currentNode.checked);
    } else {
      const updatedData = treeData.map((node, index) =>
        currentNode._depth === 0
          ? currentNode.value === node.value
            ? {
                ...node,
                checked: currentNode.checked,
                children: node.children.map((item) => ({
                  ...item,
                  checked: currentNode.checked,
                })),
              }
            : { ...node }
          : {
              ...node,
              children: node.children.map((item) =>
                currentNode.value === item.value
                  ? { ...item, checked: currentNode.checked }
                  : { ...item }
              ),
            }
      );
      setTreeData(updatedData);
    }
  };

  return (
    <div className="selectDropdown">
      <DropdownTreeSelect
        data={treeData}
        onChange={handleChange}
        showDropdown
        inlineSearchInput
        texts={{ placeholder: "Category/Product" }}
      />
    </div>
  );
};

export default FilterCheckboxDropdown;
