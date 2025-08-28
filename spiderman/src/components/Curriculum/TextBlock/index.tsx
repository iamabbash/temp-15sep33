import { Component, h } from "preact";

interface TextBlockProps
{
    header: string,
    text: string
}

export class TextBlock extends Component<TextBlockProps, any>
{
    render()
    {
        return (
            <div className="curriculum-textbox">
                {this.props.header ?
                    <div className="curriculum-textbox-header">{this.props.header}</div> : <div />
                }
                <div className="curriculum-textbox-text">
                    {this.props.text}
                </div>
            </div>
        )
    }
}
