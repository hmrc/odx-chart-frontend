import React from 'react';

interface ItemLike {
  id?: string;
  name?: string;
  children?: React.ReactNode;
}

interface FieldGroupListProps {
  items?: ItemLike[] | Record<string, ItemLike> | null; // allow undefined/null/object
  onAdd?: () => void;                                   // make optional if not always provided
  configAlternateDesignSystem?: { ShowRecordLabels?: boolean; };
}

export default function FieldGroupList(props: FieldGroupListProps) {
  // Normalize items to an array
  let itemsArray: ItemLike[] = [];

  if (Array.isArray(props.items)) {
    itemsArray = props.items;
  } else if (props.items && typeof props.items === "object") {
    itemsArray = Object.values(props.items as Record<string, ItemLike>);
  }
  // If you need the icon url, compute and use it; otherwise remove this.
  // const menuIconUrl = Utils.getImageSrc('trash', Utils.getSDKStaticConentUrl());

  return (
    <>
      {itemsArray.map((item, idx) => (
        <React.Fragment key={item.id ?? item.name ?? idx}>
          {props.configAlternateDesignSystem?.ShowRecordLabels && (
            <h2 className="govuk-heading-m">{item.name}</h2>
          )}
          {item.children}

          {/* Render an Add button if onAdd is provided; otherwise omit */}
          {props.onAdd && (
            <button
              type="button"
              className="govuk-button govuk-!-margin-top-2"
              onClick={props.onAdd}
            >
              Add
            </button>
          )}
        </React.Fragment>
      ))}
    </>
  );
}
