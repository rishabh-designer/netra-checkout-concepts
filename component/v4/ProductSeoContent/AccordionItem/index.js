import React, { useContext, useRef, useState, forwardRef } from "react";

import { toast } from "react-toastify";

import { Accordion, AccordionContext, Table } from "react-bootstrap";

import ExclusionsCrossIcon from "@/component/v3/Icons/ExclusionsCrossIcon";
import CoveragesOkIcon from "@/component/v3/Icons/CoveragesOkIcon";
import LinkIcon from "@/component/v4/Icons/LinkIcon";
import ArrowDown from "@/component/v3/Icons/ArrowDown";

import style from "./style.module.css";

const AccordionItem = React.forwardRef(
  (
    {
      id,
      title,
      content,
      isHide = false,
      showSeeMoreCTA,
      seeMoreClicked,
      setSeeMoreClicked,
      scrollDirection,
    },
    ref
  ) => {
    const { activeEventKey } = useContext(AccordionContext);
    const isExpanded = activeEventKey === id.toString();
    const [activeTabIndex, setActiveTabIndex] = useState(0);

    const firstPIndex = content.findIndex(
      (block) => block.type === "paragraph"
    );
    const firstPBlock = firstPIndex !== -1 ? content[firstPIndex] : null;

    const headerRef = useRef(null);

    return (
      <Accordion.Item
        ref={ref}
        eventKey={id.toString()}
        id={`q${id}`}
        className={style.accrdnItem}
        style={{ display: isHide ? "none" : "block" }}
      >
        <Accordion.Header
          ref={headerRef}
          className={`${style.accrdnHdr} ${isExpanded ? style.expanded : style.collapsed}`}
        >
          {title}
          <span>
            {!isExpanded ||
              (seeMoreClicked && (
                <i
                  style={{ cursor: "pointer" }}
                  onClick={(e) => {
                    e.stopPropagation(); // prevent accordion toggle
                    const sectionId = `q${id}`;
                    const url = `${window.location.origin}${window.location.pathname}#${sectionId}`;
                    navigator.clipboard.writeText(url).then(() => {
                      toast?.success?.("Link copied to share!");
                    });
                  }}
                >
                  <LinkIcon />
                </i>
              ))}
            <i>
              <ArrowDown />
            </i>
          </span>
        </Accordion.Header>

        <Accordion.Body className={style.accrdnCntnt}>
          {showSeeMoreCTA && !seeMoreClicked && firstPBlock ? (
            <>
              <div
                className="font18-r mb-3 text-black-regular"
                dangerouslySetInnerHTML={{ __html: firstPBlock.content }}
              ></div>
              <span
                className={`font20-b text-blue`}
                type="button"
                onClick={() => setSeeMoreClicked(true)}
              >
                See More...
              </span>
            </>
          ) : (
            content?.map((block, i) => {
              switch (block?.type) {
                case "paragraph":
                  return (
                    <div
                      key={i}
                      className="font18-r mb-3 text-black-regular"
                      dangerouslySetInnerHTML={{ __html: block.content }}
                    ></div>
                  );
                case "heading":
                  return (
                    <h4
                      key={i}
                      className="font24-m mb-3 text-black-regular"
                      dangerouslySetInnerHTML={{ __html: block.content }}
                    ></h4>
                  );
                case "list":
                  return (
                    <div key={i} className={`${block.className || ""}`}>
                      {block?.content?.map((item, idx) => (
                        <div key={idx} className="mb-4">
                          {item.preTitle && (
                            <h3 className="font20-b text-secondaryLight mb-0">
                              {item.preTitle}
                            </h3>
                          )}
                          <h3
                            className={`font20-b text-secondary mb-2 ${style.paragraphHeading}`}
                          >
                            {item.icon === "cross" || block.icon === "cross" ? (
                              <ExclusionsCrossIcon />
                            ) : item.icon === "ok" || block.icon === "ok" ? (
                              <CoveragesOkIcon />
                            ) : null}
                            {item.title}
                          </h3>
                          <div
                            className="font18-r mb-3 text-black-regular"
                            dangerouslySetInnerHTML={{
                              __html: item.description,
                            }}
                          ></div>
                          {item.unorderList && (
                            <ul className="list-disc pl-5">
                              {item.unorderList.map((li, liIdx) => (
                                <li
                                  key={liIdx}
                                  className="font18-r mb-1 text-black-regular"
                                >
                                  {li}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                case "unorderedList":
                  return (
                    <div key={i}>
                      <ul className="list-disc pl-5 mb-4">
                        {block.content.map((li, liIdx) => (
                          <li
                            key={liIdx}
                            className="font18-r mb-1 text-black-regular"
                          >
                            {li}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                case "table":
                  return (
                    <div key={i} className={style.tableOuter}>
                      <div className="d-none d-md-block">
                        {/* Tab Navigation */}
                        <div className={style.tableTabNav}>
                          <div className={style.tableTabButtons}>
                            {block.content.map((table, tIdx) => (
                              <button
                                key={tIdx}
                                type="button"
                                className={`font18-m ${
                                  tIdx === activeTabIndex
                                    ? "text-white " + style.activeTab
                                    : "text-gray-light"
                                }`}
                                onClick={() => setActiveTabIndex(tIdx)}
                              >
                                {table.tabName}
                              </button>
                            ))}
                          </div>
                        </div>
                        {/* Desktop View Active Tab Content */}
                        {block.content.map(
                          (table, tIdx) =>
                            tIdx === activeTabIndex && (
                              <div
                                key={tIdx}
                                className={`mb-3 ${style.tableTabCntnt}`}
                              >
                                <Table>
                                  <thead>
                                    <tr>
                                      {table.rows.map((row, rIdx) => (
                                        <th
                                          key={rIdx}
                                          className="font18-m text-secondary"
                                          width={`33.33%`}
                                        >
                                          {row.title}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr>
                                      {table.rows.map((row, rIdx) => (
                                        <td
                                          key={rIdx}
                                          className="font20-m text-black-regular"
                                          dangerouslySetInnerHTML={{
                                            __html: row.description,
                                          }}
                                        ></td>
                                      ))}
                                    </tr>
                                  </tbody>
                                </Table>
                              </div>
                            )
                        )}
                      </div>

                      <div className="d-block d-md-none">
                        {block.content.map((item, idx) => (
                          <div className={style.mblTblView} key={idx}>
                            <h5 className="font20-b text-secondary">
                              {item.tabName}
                            </h5>
                            <div>
                              {item.rows.map((row, rId) => (
                                <div key={rId}>
                                  <h6 className="font18-b text-secondary">
                                    {row.title}
                                  </h6>
                                  <div
                                    className="font18-r mb-3 text-black-regular"
                                    dangerouslySetInnerHTML={{
                                      __html: row.description,
                                    }}
                                  ></div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                default:
                  return null;
              }
            })
          )}
        </Accordion.Body>
      </Accordion.Item>
    );
  }
);

AccordionItem.displayName = "AccordionItem";

export default AccordionItem;
